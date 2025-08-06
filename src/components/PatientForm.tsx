import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Activity, Heart, Cigarette, Home, Briefcase, BellRing as Ring } from 'lucide-react';
import { PatientData } from '../types';
import { useStore } from '../store/useStore';

interface Props {
  onNext: () => void;
}

export const PatientForm: React.FC<Props> = ({ onNext }) => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<PatientData>();
  const { updatePatientData, submitPatientData, patientData, isLoading, error } = useStore();
  const [currentSection, setCurrentSection] = useState(0);
  const [predictionResult, setPredictionResult] = useState<any>(null);

  // Pre-fill form with existing data
  useEffect(() => {
    if (patientData) {
      Object.entries(patientData).forEach(([key, value]) => {
        setValue(key as keyof PatientData, value);
      });
    }
  }, [patientData, setValue]);

  const sections = [
    {
      title: 'Basic Information',
      icon: Activity,
      fields: ['age', 'gender', 'bmi', 'avgGlucoseLevel']
    },
    {
      title: 'Medical History',
      icon: Heart,
      fields: ['hypertension', 'heart_disease']
    },
    {
      title: 'Lifestyle',
      icon: Home,
      fields: ['workType', 'residenceType', 'smokingStatus', 'everMarried']
    }
  ];

  const watchedValues = watch();
  const calculateProgress = () => {
    const totalFields = sections.reduce((acc, section) => acc + section.fields.length, 0);
    const filledFields = Object.keys(watchedValues).filter(key => watchedValues[key as keyof PatientData] != null).length;
    return Math.round((filledFields / totalFields) * 100);
  };

  const onSubmit = async (data: PatientData) => {
    try {
      // Debugging: Log the values of hypertension and heartDisease
      console.log("Hypertension value:", data.hypertension);
      console.log("Heart Disease value:", data.heartDisease);

      // First, update the store
      await submitPatientData(data);

      // Prepare the data for the API
      const apiData = {
        age: parseInt(data.age.toString()),
        gender: data.gender.toLowerCase(),
        bmi: parseFloat(data.bmi.toString()),
        hypertension: data.hypertension,
        heart_disease: data.heartDisease,
        ever_married: data.everMarried,
        work_type: data.workType.toLowerCase(),
        residence_type: data.residenceType.toLowerCase(),
        avg_glucose_level: parseFloat(data.avgGlucoseLevel.toString()),
        smoking_status: data.smokingStatus.toLowerCase()
      };

      console.log("🚀 Sending Data to Backend:", apiData);

      // Make the API call
      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(apiData)
      });

      const result = await response.json();
      console.log("✅ Response from Backend:", result);
      setPredictionResult(result);
      console.log("🚀 Prediction Result:", predictionResult);

      // Move to the next step
      onNext();
    } catch (err) {
      console.error('Error submitting patient data:', err);
    }
  };

  const nextSection = () => {
    if (currentSection < sections.length - 1) {
      setCurrentSection(curr => curr + 1);
    }
  };

  const prevSection = () => {
    if (currentSection > 0) {
      setCurrentSection(curr => curr - 1);
    }
  };

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => useStore.getState().setError(null)}
          className="mt-2 text-sm text-red-600 hover:text-red-800"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Form Progress</span>
          <span className="text-sm font-medium text-blue-600">{calculateProgress()}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${calculateProgress()}%` }}
          ></div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Section Navigation */}
        <div className="flex justify-center space-x-4 mb-8">
          {sections.map((section, idx) => {
            const Icon = section.icon;
            return (
              <button
                key={section.title}
                type="button"
                onClick={() => setCurrentSection(idx)}
                className={`flex flex-col items-center p-4 rounded-lg transition-all ${currentSection === idx
                    ? 'bg-blue-50 text-blue-600 border-2 border-blue-200'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
              >
                <Icon className="h-6 w-6 mb-2" />
                <span className="text-sm font-medium">{section.title}</span>
              </button>
            );
          })}
        </div>

        {/* Form Sections */}
        <div className="bg-white rounded-xl shadow-lg p-6 transition-all duration-300">
          {currentSection === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">age</label>
                <div className="relative">
                  <input
                    type="number"
                    {...register('age', { required: true, min: 0, max: 120 })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 pl-10"
                  />
                  <Activity className="h-5 w-5 text-gray-400 absolute left-3 top-[50%] transform -translate-y-[50%]" />
                </div>
                {errors.age && (
                  <p className="mt-1 text-sm text-red-600">Please enter a valid age</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">gender</label>
                <select
                  {...register('gender', { required: true })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="">Select gender</option>
                  <option value="male">male</option>
                  <option value="female">female</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">bmi</label>
                <input
                  type="number"
                  step="0.1"
                  {...register('bmi', { required: true, min: 10, max: 50 })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Enter BMI"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Average Glucose Level
                </label>
                <input
                  type="number"
                  step="0.1"
                  {...register('avgGlucoseLevel', { required: true })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="mg/dL"
                />
              </div>
            </div>
          )}

          {currentSection === 1 && (
            <div className="space-y-6">
              <div className="col-span-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical History</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">hypertension</label>
                  <div className="flex items-center space-x-4">
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        {...register('hypertension')}
                        value="true"
                        className="form-radio text-blue-600"
                      />
                      <span className="ml-2">true</span>
                    </label>
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        {...register('hypertension')}
                        value="false"
                        className="form-radio text-blue-600"
                      />
                      <span className="ml-2">false</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">heart_disease</label>
                  <div className="flex items-center space-x-4">
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        {...register('heartDisease')}
                        value="true"
                        className="form-radio text-blue-600"
                      />
                      <span className="ml-2">true</span>
                    </label>
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        {...register('heartDisease')}
                        value="false"
                        className="form-radio text-blue-600"
                      />
                      <span className="ml-2">false</span>
                    </label>
                  </div>
                </div>

                {/* Additional Medical History Information */}
                <div className="col-span-2 mt-6">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                    <h4 className="text-sm font-semibold text-blue-800 mb-2">Current Medical Status</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <p className="font-medium">Blood Pressure:</p>
                        <p>145/90 mmHg (Last checked: 2 days ago)</p>
                      </div>
                      <div>
                        <p className="font-medium">Heart Rate:</p>
                        <p>78 BPM (Resting)</p>
                      </div>
                      <div>
                        <p className="font-medium">Cholesterol:</p>
                        <p>Total: 210 mg/dL</p>
                      </div>
                      <div>
                        <p className="font-medium">Last Check-up:</p>
                        <p>March 15, 2024</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentSection === 2 && (
            <div className="space-y-6">
              <div className="col-span-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Lifestyle Information</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">work_type</label>
                  <div className="relative">
                    <select
                      {...register('workType', { required: true })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 pl-10"
                    >
                      <option value="">Select work type</option>
                      <option value="private">private</option>
                      <option value="self-employed">Self Employed</option>
                      <option value="govt_job">Government Job</option>
                      <option value="children">Children</option>
                      <option value="never_worked">Never Worked</option>
                    </select>
                    <Briefcase className="h-5 w-5 text-gray-400 absolute left-3 top-[50%] transform -translate-y-[50%]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Residence_type</label>
                  <div className="relative">
                    <select
                      {...register('residenceType', { required: true })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 pl-10"
                    >
                      <option value="">Select residence type</option>
                      <option value="urban">urban</option>
                      <option value="rural">rural</option>
                    </select>
                    <Home className="h-5 w-5 text-gray-400 absolute left-3 top-[50%] transform -translate-y-[50%]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">smoking_status</label>
                  <div className="relative">
                    <select
                      {...register('smokingStatus', { required: true })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 pl-10"
                    >
                      <option value="">Select smoking status</option>
                      <option value="never_smoked">Never Smoked</option>
                      <option value="formerly_smoked">formerly smoked</option>
                      <option value="smokes">Smokes</option>
                      <option value="previously_smoked">Previously Smoked</option>
                    </select>
                    <Cigarette className="h-5 w-5 text-gray-400 absolute left-3 top-[50%] transform -translate-y-[50%]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">ever_married</label>
                  <div className="flex items-center space-x-4">
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        {...register('everMarried')}
                        value="yes"
                        className="form-radio text-blue-600"
                      />
                      <span className="ml-2">yes</span>
                    </label>
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        {...register('everMarried')}
                        value="no"
                        className="form-radio text-blue-600"
                      />
                      <span className="ml-2">no</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation and Submit */}
          <div className="flex justify-between mt-6">
            {currentSection > 0 && (
              <button
                type="button"
                onClick={prevSection}
                className="px-6 py-2 text-sm font-medium text-white bg-gray-600 rounded-lg"
              >
                Previous
              </button>
            )}
            <div className="flex space-x-4">
              {currentSection < sections.length - 1 && (
                <button
                  type="button"
                  onClick={nextSection}
                  className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg"
                >
                  Next
                </button>
              )}
              {currentSection === sections.length - 1 && (
                <button
                  type="submit"
                  className="px-6 py-2 text-sm font-medium text-white bg-green-600 rounded-lg"
                  disabled={isLoading}
                >
                  {isLoading ? 'Submitting...' : 'Submit'}
                </button>
              )}
            </div>
          </div>
        </div>
      </form>

      {/* Display prediction result if available */}
      {predictionResult && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Prediction Result</h3>
          <pre className="text-sm text-green-700">{JSON.stringify(predictionResult, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};