"""
Temporal Persistence Tracker (IEEE Paper Section V-B Eq. 3 & Algorithm 1)
-------------------------------------------------------------------------
Maintains a sliding window of length `n` frames per `source_id`.
Declares a persistent candidate fire event only when at least `k` out of the
last `n` frames contain a detection >= confidence threshold tau_c:

    sum_{t=T-n+1}^{T} z_t >= k
"""

from collections import deque
from typing import Dict, Deque, Any


class TemporalPersistenceTracker:
    def __init__(self):
        self._windows: Dict[str, Deque[int]] = {}

    def reset(self, source_id: str) -> None:
        self._windows.pop(source_id, None)

    def update(self, source_id: str, has_detection: bool, k: int = 3, n: int = 5) -> Dict[str, Any]:
        window = self._windows.get(source_id)
        if window is None or window.maxlen != n:
            prev = list(window) if window is not None else []
            window = deque(prev[-n:], maxlen=n)
            self._windows[source_id] = window

        z_t = 1 if has_detection else 0
        window.append(z_t)
        hits = sum(window)
        confirmed = hits >= k

        return {
            "source_id": source_id,
            "z_t": z_t,
            "window_hits": hits,
            "window_len": len(window),
            "required_k": k,
            "window_n": n,
            "temporal_confirmed": confirmed,
            "history": list(window),
        }


temporal_tracker = TemporalPersistenceTracker()
