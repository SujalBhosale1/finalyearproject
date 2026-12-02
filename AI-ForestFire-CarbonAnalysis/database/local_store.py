import copy
import json
import os
import threading
from datetime import datetime
from typing import Any, Dict, List, Optional
from bson import ObjectId


class _InsertOneResult:
    def __init__(self, inserted_id: ObjectId):
        self.inserted_id = inserted_id


class _UpdateResult:
    def __init__(self, matched_count: int, modified_count: int):
        self.matched_count = matched_count
        self.modified_count = modified_count


def _serialize_doc(obj: Any) -> Any:
    if isinstance(obj, ObjectId):
        return {"__oid__": str(obj)}
    if isinstance(obj, datetime):
        return {"__dt__": obj.isoformat()}
    if isinstance(obj, dict):
        return {k: _serialize_doc(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_serialize_doc(v) for v in obj]
    return obj


def _deserialize_doc(obj: Any) -> Any:
    if isinstance(obj, dict):
        if list(obj.keys()) == ["__oid__"]:
            return ObjectId(obj["__oid__"])
        if list(obj.keys()) == ["__dt__"]:
            return datetime.fromisoformat(obj["__dt__"])
        return {k: _deserialize_doc(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_deserialize_doc(v) for v in obj]
    return obj


def _matches_query(doc: Dict[str, Any], query: Dict[str, Any]) -> bool:
    for key, expected in query.items():
        val = doc.get(key)
        if isinstance(expected, ObjectId) and isinstance(val, str):
            if str(expected) != val:
                return False
        elif isinstance(val, ObjectId) and isinstance(expected, str):
            if str(val) != expected:
                return False
        elif val != expected:
            return False
    return True


class _LocalCursor:
    def __init__(self, docs: List[Dict[str, Any]]):
        self._docs = docs
        self._idx = 0

    def sort(self, field: str, direction: int = 1):
        def _sort_key(d: Dict[str, Any]):
            val = d.get(field)
            if isinstance(val, datetime):
                return val.timestamp()
            if val is None:
                return 0
            return val

        self._docs.sort(key=_sort_key, reverse=(direction < 0))
        return self

    def skip(self, n: int):
        self._docs = self._docs[n:]
        return self

    def limit(self, n: int):
        self._docs = self._docs[:n]
        return self

    async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
        if length is None:
            return [copy.deepcopy(d) for d in self._docs]
        return [copy.deepcopy(d) for d in self._docs[:length]]

    def __aiter__(self):
        self._idx = 0
        return self

    async def __anext__(self) -> Dict[str, Any]:
        if self._idx >= len(self._docs):
            raise StopAsyncIteration
        item = copy.deepcopy(self._docs[self._idx])
        self._idx += 1
        return item


class _LocalAggregateCursor:
    def __init__(self, docs: List[Dict[str, Any]]):
        self._docs = docs

    async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
        if length is None:
            return self._docs
        return self._docs[:length]


class LocalCollection:
    """Async Motor-compatible persistent JSON collection fallback."""

    def __init__(self, store: "LocalPersistentDatabase", name: str):
        self._store = store
        self._name = name

    async def insert_one(self, document: Dict[str, Any]) -> _InsertOneResult:
        doc = copy.deepcopy(document)
        oid = doc.get("_id")
        if not isinstance(oid, ObjectId):
            oid = ObjectId(str(oid)) if oid else ObjectId()
            doc["_id"] = oid
        self._store.append_doc(self._name, doc)
        return _InsertOneResult(oid)

    def find(self, query: Optional[Dict[str, Any]] = None) -> _LocalCursor:
        docs = self._store.read_collection(self._name)
        q = query or {}
        matched = [copy.deepcopy(d) for d in docs if _matches_query(d, q)]
        return _LocalCursor(matched)

    async def find_one(self, query: Optional[Dict[str, Any]] = None) -> Optional[Dict[str, Any]]:
        docs = self._store.read_collection(self._name)
        q = query or {}
        for d in docs:
            if _matches_query(d, q):
                return copy.deepcopy(d)
        return None

    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any]) -> _UpdateResult:
        return self._store.update_first(self._name, query, update)

    async def count_documents(self, query: Optional[Dict[str, Any]] = None) -> int:
        docs = self._store.read_collection(self._name)
        q = query or {}
        return sum(1 for d in docs if _matches_query(d, q))

    def aggregate(self, pipeline: List[Dict[str, Any]]) -> _LocalAggregateCursor:
        docs = self._store.read_collection(self._name)
        result_docs = docs
        for stage in pipeline:
            if "$group" in stage:
                spec = stage["$group"]
                grouped: Dict[str, Any] = {"_id": spec.get("_id")}
                for out_field, expr in spec.items():
                    if out_field == "_id" or not isinstance(expr, dict):
                        continue
                    if "$sum" in expr and isinstance(expr["$sum"], str) and expr["$sum"].startswith("$"):
                        src_field = expr["$sum"][1:]
                        grouped[out_field] = sum(float(d.get(src_field, 0) or 0) for d in result_docs)
                result_docs = [grouped] if result_docs else []
        return _LocalAggregateCursor(result_docs)


class LocalPersistentDatabase:
    """Thread-safe JSON-backed Motor database fallback so alerts and detections always persist."""

    def __init__(self, db_path: str):
        self.db_path = db_path
        self.is_local_fallback = True
        self._lock = threading.Lock()
        os.makedirs(os.path.dirname(db_path), exist_ok=True)
        if not os.path.exists(db_path):
            self._write_all({})

    def _read_all(self) -> Dict[str, List[Dict[str, Any]]]:
        try:
            with open(self.db_path, "r", encoding="utf-8") as f:
                raw = json.load(f)
            return {col: [_deserialize_doc(d) for d in items] for col, items in raw.items()}
        except Exception:
            return {}

    def _write_all(self, data: Dict[str, List[Dict[str, Any]]]) -> None:
        serializable = {col: [_serialize_doc(d) for d in items] for col, items in data.items()}
        tmp_path = f"{self.db_path}.tmp"
        with open(tmp_path, "w", encoding="utf-8") as f:
            json.dump(serializable, f, indent=2)
        os.replace(tmp_path, self.db_path)

    def read_collection(self, name: str) -> List[Dict[str, Any]]:
        with self._lock:
            return self._read_all().get(name, [])

    def append_doc(self, name: str, doc: Dict[str, Any]) -> None:
        with self._lock:
            all_data = self._read_all()
            all_data.setdefault(name, []).append(doc)
            self._write_all(all_data)

    def update_first(self, name: str, query: Dict[str, Any], update: Dict[str, Any]) -> _UpdateResult:
        with self._lock:
            all_data = self._read_all()
            docs = all_data.get(name, [])
            for d in docs:
                if _matches_query(d, query):
                    if "$set" in update:
                        for k, v in update["$set"].items():
                            d[k] = v
                    self._write_all(all_data)
                    return _UpdateResult(1, 1)
            return _UpdateResult(0, 0)

    def __getitem__(self, name: str) -> LocalCollection:
        return LocalCollection(self, name)
