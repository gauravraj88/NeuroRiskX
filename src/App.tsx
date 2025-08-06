import React, { lazy, Suspense } from 'react';
import { Brain, Activity, Heart } from 'lucide-react';
import { StepIndicator } from './components/StepIndicator';
import { PatientForm } from './components/PatientForm';
import { useStore } from './store/useStore';
import { FormStep } from './types';

const ResultDashboard = lazy(() => import('./components/ResultsDashboard').then(m => ({ default: m.ResultsDashboard })));

const steps: FormStep[] = [
  {
    id: 'personal',
    title: 'Personal Information',
    description: 'Basic patient details and medical history'
  },
  {
    id: 'results',
    title: 'Risk Assessment',
    description: 'Analysis and recommendations'
  }
];

function App() {
  const { currentStep, setCurrentStep, isLoading } = useStore();

  const handleNext = () => {
    setCurrentStep(currentStep + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Brain className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">NeuroRiskX</h1>
                <p className="text-sm text-gray-500">Advanced Stroke Risk Assessment</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Activity className="h-5 w-5 text-green-500" />
                <span>System Status: Active</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Heart className="h-5 w-5 text-red-500" />
                <span>Emergency Support: 24/7</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-xl p-6 backdrop-blur-lg bg-opacity-90">
          <StepIndicator steps={steps} />

          <div className="mt-8">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
                <p className="mt-4 text-gray-600">Processing your data...</p>
              </div>
            ) : (
              <>
                {currentStep === 0 && <PatientForm onNext={handleNext} />}
                
                {currentStep === 1 && (
                  <Suspense
                    fallback={
                      <div className="flex flex-col items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
                        <p className="mt-4 text-gray-600">Loading your results...</p>
                      </div>
                    }
                  >
                    <ResultDashboard />
                  </Suspense>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-white mt-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">About NeuroRiskX</h3>
              <p className="mt-2 text-sm text-gray-500">
                Advanced stroke risk assessment powered by machine learning and explainable AI technology.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">Emergency Contact</h3>
              <p className="mt-2 text-sm text-gray-500">
                24/7 Support Hotline: 1-800-NEURO-HELP
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">Legal</h3>
              <p className="mt-2 text-sm text-gray-500">
                © 2024 NeuroRiskX. All rights reserved. For medical professionals only.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

