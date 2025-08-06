import axios from 'axios';

const API_URL = 'http://localhost:8000/predict';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Define TypeScript Interface for Patient Data
interface PatientData {
  age: number;
  gender: string;
  bmi: number;
  hypertension: boolean;
  heartDisease: boolean;
  everMarried: string;
  workType: string;
  residenceType: string;
  avgGlucoseLevel: number;
  smokingStatus: string;
}

// Define Interface for API Response
interface PredictionResponse {
  strokePrediction: boolean;
  riskScore: number;
  confidenceScore: number;
  topFeatures: { feature: string; impact: number; description: string; }[];
  recommendations: string[];
  age: number;
  bmi: number;
  average_glucose_level: number;
  gender: string;
}

export const predictionService = {
  async getPrediction(patientData: PatientData): Promise<PredictionResponse> {
    const response = await api.post('', {
      age: patientData.age,
      gender: patientData.gender.toLowerCase(),
      bmi: patientData.bmi,
      hypertension: !!patientData.hypertension,
      heart_disease: !!patientData.heartDisease,
      ever_married: patientData.everMarried.toLowerCase(),
      work_type: patientData.workType.toLowerCase(),
      residence_type: patientData.residenceType.toLowerCase(),
      avg_glucose_level: patientData.avgGlucoseLevel,
      smoking_status: patientData.smokingStatus.toLowerCase(),
    });

    return {
      strokePrediction: response.data.stroke_prediction,
      riskScore: response.data.risk_score,
      confidenceScore: response.data.confidence_score,
      topFeatures: response.data.top_features,
      recommendations: response.data.recommendations,
      age: response.data.age,
      bmi: response.data.bmi,
      average_glucose_level: response.data.average_glucose_level,
      gender: response.data.gender
    };
  },
};
