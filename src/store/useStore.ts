import { create } from 'zustand';
import { PatientData, PredictionResult } from '../types';
import { predictionService } from '../services/api';

interface Store {
  currentStep: number;
  patientData: Partial<PatientData>;
  predictionResult: PredictionResult | null;
  isLoading: boolean;
  error: string | null;
  setCurrentStep: (step: number) => void;
  updatePatientData: (data: Partial<PatientData>) => void;
  setPredictionResult: (result: PredictionResult) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  submitPatientData: (data: PatientData) => Promise<void>;
}

export const useStore = create<Store>((set) => ({
  currentStep: 0,
  patientData: {},
  predictionResult: null,
  isLoading: false,
  error: null,
  setCurrentStep: (step) => set({ currentStep: step }),
  updatePatientData: (data) =>
    set((state) => ({ patientData: { ...state.patientData, ...data } })),
  setPredictionResult: (result) => set({ predictionResult: result }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  submitPatientData: async (data: PatientData) => {
    set({ isLoading: true, error: null });
    try {
      const result  = await predictionService.getPrediction(data);
      set({ 
        predictionResult: result,
        currentStep: 1,
        isLoading: false 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An error occurred',
        isLoading: false 
      });
    }
  },
}));