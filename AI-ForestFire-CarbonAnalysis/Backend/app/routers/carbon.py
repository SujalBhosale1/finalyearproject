from typing import List, Optional
from datetime import datetime, timezone
from pydantic import BaseModel, Field
import importlib
from fastapi import APIRouter, HTTPException, Query
from database.connection import get_database

carbon_calc_module = importlib.import_module("Carbon-module.carbon_calculator")
calculate_co2_emissions = carbon_calc_module.calculate_co2_emissions
run_paper_case_study = carbon_calc_module.run_paper_case_study
ForestBiomassDefaults = carbon_calc_module.ForestBiomassDefaults

router = APIRouter(prefix="/api/v1/carbon", tags=["Carbon Footprint Engine"])


class CarbonCalculationRequest(BaseModel):
    burned_area_hectares: float = Field(..., gt=0, description="Burned area in hectares (ha)")
    forest_type: str = Field("tropical_dry_forest", description="Forest biomass preset key")
    custom_biomass_density: Optional[float] = Field(None, gt=0, description="Custom biomass density (t/ha)")
    custom_combustion_factor: Optional[float] = Field(None, ge=0, le=1.0, description="Custom combustion factor (0-1)")
    custom_carbon_fraction: Optional[float] = Field(None, ge=0, le=1.0, description="Custom carbon fraction Cf (0.45 - 0.47)")
    custom_emission_factor: Optional[float] = Field(None, gt=0, description="Legacy custom emission factor")


def fix_mongo_id(doc: dict) -> dict:
    if doc and "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    return doc


@router.post("/calculate", response_model=dict)
async def calculate_carbon_footprint(req: CarbonCalculationRequest):
    """
    Computes greenhouse gas (CO2) emissions based on Research Paper Equation (1):
        CO2 (t) = A * B * CF * Cf * (44 / 12)
    Provides intermediate values (Dry matter, Combusted, Carbon, CO2) and real-world equivalents.
    """
    result = calculate_co2_emissions(
        burned_area_ha=req.burned_area_hectares,
        forest_type=req.forest_type,
        custom_biomass_density=req.custom_biomass_density,
        custom_combustion_factor=req.custom_combustion_factor,
        custom_carbon_fraction=req.custom_carbon_fraction,
        custom_emission_factor=req.custom_emission_factor
    )

    db = get_database()
    record_id = None
    if db is not None:
        try:
            record = {
                "detection_id": "manual_calculation",
                "burned_area_hectares": req.burned_area_hectares,
                "biomass_density": result["biomass_density_t_ha"],
                "combustion_factor": result["combustion_factor"],
                "carbon_fraction": result["carbon_fraction_cf"],
                "step1_dry_matter": result["step1_dry_matter_affected_tonnes"],
                "step2_biomass_combusted": result["step2_biomass_combusted_tonnes"],
                "step3_carbon_released": result["step3_carbon_released_tonnes_c"],
                "step4_co2_released": result["step4_co2_released_tonnes"],
                "co2_emissions_tonnes": result["co2_emissions_tonnes"],
                "severity": result["severity"],
                "equivalencies": result["equivalencies"],
                "timestamp": datetime.now(timezone.utc)
            }
            res = await db["carbon_estimations"].insert_one(record)
            record_id = str(res.inserted_id)
        except Exception:
            pass

    return {
        "status": "success",
        "calculation_id": record_id,
        "results": result
    }


@router.get("/case-study", response_model=dict)
async def get_case_study_benchmark():
    """
    Returns the exact worked example benchmark calculation from Section 7 of the paper:
    Tropical dry forest, 5.2 hectares, B=180 t/ha, CF=0.50, Cf=0.47 -> 806.52 t CO2.
    """
    return run_paper_case_study()


@router.get("/presets", response_model=dict)
async def get_forest_presets():
    """
    Returns available biome presets and formula derivation specifications.
    """
    return {
        "formula": "CO2 (t) = A * B * CF * Cf * (44/12)",
        "derivation_steps": [
            "Step 1: Dry matter affected (t) = A * B",
            "Step 2: Biomass combusted (t) = Dry matter * CF",
            "Step 3: Carbon released (t C) = Biomass combusted * Cf",
            "Step 4: CO2 released (t CO2) = Carbon released * (44/12)"
        ],
        "presets": ForestBiomassDefaults.FOREST_TYPES
    }


@router.get("/history", response_model=List[dict])
async def get_carbon_history(
    limit: int = Query(20, ge=1, le=100),
    skip: int = Query(0, ge=0)
):
    """
    Retrieves historical carbon emission estimation records.
    """
    db = get_database()
    if db is None:
        return []

    try:
        cursor = db["carbon_estimations"].find({}).sort("timestamp", -1).skip(skip).limit(limit)
        history = []
        async for doc in cursor:
            history.append(fix_mongo_id(doc))
        return history
    except Exception:
        return []
