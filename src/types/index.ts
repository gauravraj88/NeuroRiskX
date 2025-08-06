export interface PatientData {
  age: number;
  gender: 'male' | 'female';
  bmi: number;
  hypertension: boolean;
  heartDisease: boolean;
  everMarried : 'yes' | 'no';
  workType: 'private' | 'self-employed' | 'govt_job' | 'children' | 'never_worked';
  residenceType: 'urban' | 'rural';
  avgGlucoseLevel: number;
  smokingStatus: 'formerly_smoked' | 'never_smoked' | 'smokes' | 'unknown';
}

export interface PredictionResult {
  strokePrediction: boolean;
  riskScore: number;
  confidenceScore: number;
  topFeatures: {
    feature: string;
    impact: number;
    description: string;
  }[];
  recommendations: string[];
  age: number;
  gender: string;
  bmi: number;
  average_glucose_level: number;
}

export interface FormStep {
  id: string;
  title: string;
  description: string;
}