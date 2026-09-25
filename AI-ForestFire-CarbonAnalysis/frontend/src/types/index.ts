export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type AlertStatus = 'Active' | 'Investigating' | 'Resolved' | 'Dispatched';

export interface FireDetection {
  id: string;
  locationName: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  severity: SeverityLevel;
  confidence: number;
  fireProbability: number;
  smokeProbability: number;
  estimatedAreaHectares: number;
  estimatedCO2EmissionsTons: number;
  timestamp: string;
  imageUrl?: string;
  cameraSource: string;
  status: AlertStatus;
}

export interface MapMarkerItem {
  id: string;
  title: string;
  lat: number;
  lng: number;
  type: 'active-fire' | 'controlled-burn' | 'high-risk' | 'sensor-node' | 'drone-patrol';
  severity: SeverityLevel;
  temperatureCelsius: number;
  humidityPercent: number;
  windSpeedKmh: number;
  statusText: string;
  updatedAt: string;
}

export interface CarbonImpactInput {
  forestType: string;
  areaBurnedHectares: number;
  biomassDensityTonsPerHa: number;
  combustionFactor: number;
  carbonFraction: number;
}

export interface CarbonImpactResult {
  co2ReleasedTons: number;
  carbonSequesteredLostTons: number;
  equivalentTreesLost: number;
  equivalentPassengerCarsYearly: number;
  equivalentHomesPoweredYearly: number;
}

export interface AlertNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  severity: SeverityLevel;
  location: string;
  status: AlertStatus;
  read: boolean;
}

export interface ReportData {
  id: string;
  reportName: string;
  region: string;
  dateGenerated: string;
  detectionsCount: number;
  co2ImpactTons: number;
  status: 'Completed' | 'Processing' | 'Archived';
  fileSize: string;
  downloadUrl: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string[];
  journal: string;
  year: number;
  doi: string;
  abstract: string;
  citationCount: number;
  pdfLink: string;
}

export interface SystemWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  fireRiskIndex: 'Low' | 'Moderate' | 'High' | 'Extreme';
  forecast: string;
}
