"""
Carbon Footprint Estimation Module
Based on Equation (1) from research paper:
'AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis'
Authors: Kavita Patil, Sujal Bhosale, Gaurav Gavhane, Amar Khatal, Vedashri Giri

Mathematical Formula:
    CO2 (t) = A * B * CF * Cf * (44 / 12)

Where:
    A  = Burned area in hectares (ha)
    B  = Above-ground biomass density (tonnes dry matter / ha) from biome land-cover lookup
    CF = Combustion factor (proportion of biomass consumed, 0.0 - 1.0)
    Cf = Fraction of carbon in dry biomass (typically 0.45 - 0.47, standard default 0.47)
    (44 / 12) = Molecular weight ratio of CO2 (44) to elemental Carbon (12) ~ 3.6667
"""

from typing import Dict, Any, Optional
import math


class ForestBiomassDefaults:
    """
    Biome-specific land cover lookup presets referenced in Section 6.5 & Section 7.
    """
    FOREST_TYPES: Dict[str, Dict[str, Any]] = {
        "tropical_dry_forest": {
            "name": "Tropical Dry Forest",
            "biomass_density": 180.0,       # t/ha (Case Study Benchmark in Section 7)
            "combustion_factor": 0.50,      # CF
            "carbon_fraction": 0.47,        # Cf
            "emission_factor": 1580.0       # legacy g CO2/kg reference
        },
        "tropical_rainforest": {
            "name": "Tropical Rainforest",
            "biomass_density": 250.0,       # t/ha
            "combustion_factor": 0.50,
            "carbon_fraction": 0.47,
            "emission_factor": 1580.0
        },
        "temperate_forest": {
            "name": "Temperate Forest",
            "biomass_density": 150.0,       # t/ha
            "combustion_factor": 0.45,
            "carbon_fraction": 0.47,
            "emission_factor": 1560.0
        },
        "boreal_forest": {
            "name": "Boreal Forest",
            "biomass_density": 90.0,        # t/ha
            "combustion_factor": 0.40,
            "carbon_fraction": 0.47,
            "emission_factor": 1560.0
        },
        "grassland": {
            "name": "Grassland / Low Biomass",
            "biomass_density": 50.0,        # t/ha (40-60 t/ha cited in Section 7.3)
            "combustion_factor": 0.70,
            "carbon_fraction": 0.47,
            "emission_factor": 1610.0
        },
        "shrubland_savannah": {
            "name": "Shrubland / Savannah",
            "biomass_density": 20.0,        # t/ha
            "combustion_factor": 0.72,
            "carbon_fraction": 0.47,
            "emission_factor": 1610.0
        }
    }


def calculate_co2_emissions(
    burned_area_ha: float,
    forest_type: str = "tropical_dry_forest",
    custom_biomass_density: Optional[float] = None,
    custom_combustion_factor: Optional[float] = None,
    custom_carbon_fraction: Optional[float] = None,
    custom_emission_factor: Optional[float] = None
) -> Dict[str, Any]:
    """
    Computes greenhouse gas (CO2) emissions using the research paper's Equation (1):
        CO2 (t) = A * B * CF * Cf * (44 / 12)

    Executes stepwise derivation as specified in Section 7.2:
        Step 1: Dry matter affected (t) = A * B
        Step 2: Biomass combusted (t) = Dry matter * CF
        Step 3: Carbon released (t C) = Biomass combusted * Cf
        Step 4: CO2 released (t CO2) = Carbon released * (44 / 12)
    """
    defaults = ForestBiomassDefaults.FOREST_TYPES.get(
        forest_type,
        ForestBiomassDefaults.FOREST_TYPES.get("temperate_forest")
    )

    B = custom_biomass_density if custom_biomass_density is not None else defaults["biomass_density"]
    CF = custom_combustion_factor if custom_combustion_factor is not None else defaults["combustion_factor"]
    Cf = custom_carbon_fraction if custom_carbon_fraction is not None else defaults.get("carbon_fraction", 0.47)

    A = max(float(burned_area_ha), 0.0)

    # Stepwise derivation
    dry_matter_affected = A * B
    biomass_combusted = dry_matter_affected * CF
    carbon_released = biomass_combusted * Cf
    co2_released = carbon_released * (44.0 / 12.0)

    # IEEE Paper Eq. (7): First-order relative uncertainty propagation
    # delta_E^2 ≈ delta_A^2 + delta_B^2 + delta_CF^2 + delta_Cf^2
    delta_a, delta_b, delta_cf, delta_c = 0.15, 0.20, 0.15, 0.04
    rel_uncertainty = math.sqrt(delta_a**2 + delta_b**2 + delta_cf**2 + delta_c**2)
    co2_min = max(0.0, co2_released * (1.0 - rel_uncertainty))
    co2_max = co2_released * (1.0 + rel_uncertainty)

    # Impact Equivalencies (EPA & IPCC benchmarks)
    # Average passenger vehicle produces ~4.63 metric tonnes of CO2 per year
    passenger_cars_annual = co2_released / 4.63 if co2_released > 0 else 0.0
    # ~16.5 tree seedlings grown for 10 years sequester 1 metric tonne of CO2
    tree_seedlings_10yr = co2_released * 16.5
    # Average residential home produces ~7.2 metric tonnes of CO2 per year
    homes_annual_energy = co2_released / 7.2 if co2_released > 0 else 0.0

    # Severity Classification (Section 6.4 & 7.3)
    if co2_released > 500.0 or A > 25.0:
        severity = "Critical"
        recommended_action = "Immediate Agency Emergency Dispatch & GIS Alert"
    elif co2_released >= 50.0 or A >= 2.0:
        severity = "Medium"
        recommended_action = "Dispatch Local Fire Units + GIS Map Tracking"
    else:
        severity = "Low"
        recommended_action = "Passive Sensor Monitoring & Registry Logging"

    return {
        "status": "success",
        "formula": "CO2 (t) = A * B * CF * Cf * (44/12)",
        "forest_type_key": forest_type,
        "forest_type_name": defaults["name"],
        
        # Core Parameters
        "burned_area_ha": round(A, 4),
        "biomass_density_t_ha": round(B, 2),
        "combustion_factor": round(CF, 4),
        "carbon_fraction_cf": round(Cf, 4),
        "molecular_ratio_co2_c": round(44.0 / 12.0, 4),
        
        # Stepwise intermediate values (Section 7.2)
        "step1_dry_matter_affected_tonnes": round(dry_matter_affected, 2),
        "step2_biomass_combusted_tonnes": round(biomass_combusted, 2),
        "step3_carbon_released_tonnes_c": round(carbon_released, 2),
        "step4_co2_released_tonnes": round(co2_released, 2),
        
        # Backward-compatible fields & IEEE Eq. (7) uncertainty range
        "co2_emissions_tonnes": round(co2_released, 2),
        "co2_min_tonnes": round(co2_min, 2),
        "co2_max_tonnes": round(co2_max, 2),
        "relative_uncertainty_percent": round(rel_uncertainty * 100.0, 1),
        "emission_factor_g_kg": defaults.get("emission_factor", 1560.0),
        
        # Real-world Environmental Impact Equivalencies
        "equivalencies": {
            "passenger_cars_driven_one_year": int(round(passenger_cars_annual)),
            "tree_seedlings_grown_10_years": int(round(tree_seedlings_10yr)),
            "homes_annual_electricity_use": int(round(homes_annual_energy))
        },
        
        # Severity ranking & protocol
        "severity": severity,
        "recommended_action": recommended_action
    }


def estimate_burned_area_from_bbox(
    image_width_m: float,
    image_height_m: float,
    bbox_normalized_width: float,
    bbox_normalized_height: float
) -> float:
    """
    Estimates the burned area in hectares based on camera/UAV ground FOV dimensions
    and the normalized bounding box size.
    1 Hectare = 10,000 square meters.
    """
    box_width_m = bbox_normalized_width * image_width_m
    box_height_m = bbox_normalized_height * image_height_m
    area_sq_m = box_width_m * box_height_m
    area_ha = area_sq_m / 10000.0
    return round(area_ha, 4)


def run_paper_case_study() -> Dict[str, Any]:
    """
    Executes the exact worked example scenario documented in Section 7.1 & 7.2:
        - Region: Tropical dry forest
        - Burned Area (A): 5.2 ha
        - Biomass Density (B): 180 t/ha
        - Combustion Factor (CF): 0.50
        - Carbon Fraction (Cf): 0.47
        - Expected Dry matter: 936.0 t
        - Expected Biomass combusted: 468.0 t
        - Expected Carbon released: 219.96 t C
        - Expected CO2 released: ~806.5 t CO2
    """
    return calculate_co2_emissions(
        burned_area_ha=5.2,
        forest_type="tropical_dry_forest",
        custom_biomass_density=180.0,
        custom_combustion_factor=0.50,
        custom_carbon_fraction=0.47
    )
