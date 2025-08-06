import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line, CartesianGrid, Legend
} from 'recharts';
import { Download, Share2, AlertTriangle, ThumbsUp, Calendar, TrendingUp, ChevronsUp } from 'lucide-react';
import { useStore } from '../store/useStore';
import { jsPDF } from 'jspdf';
import { PatientData } from '../types';


export const ResultsDashboard: React.FC = () => {
  const predictionResult = useStore((state) => state.predictionResult);
  console.log(predictionResult);
  const patientData = useStore((state) => state.patientData);
  const [activeTab, setActiveTab] = useState('overview');
  const [isDownloading, setIsDownloading] = useState(false);

  if (!predictionResult) return null;

  const generatePDF = async (patientData : PatientData) => {
    setIsDownloading(true);
    console.log(patientData);
        try {
      // First try the API endpoint
      const response = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          age: parseInt(patientData.age.toString()),
          gender: patientData.gender.toLowerCase(),
          bmi: parseFloat(patientData.bmi.toString()),
          hypertension: patientData.hypertension === true,
          heart_disease: patientData.heartDisease === true,
          ever_married: patientData.everMarried === 'yes',
          work_type: patientData.workType.toLowerCase(),
          residence_type: patientData.residenceType.toLowerCase(),
          avg_glucose_level: parseFloat(patientData.avgGlucoseLevel.toString()),
          smoking_status: patientData.smokingStatus.toLowerCase()
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate report from API');
      }

      // Get the blob from the response
      const blob = await response.blob();
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary link element
      const link = document.createElement('a');
      link.href = url;
      link.download = 'medical-report.pdf';
      
      // Append to body, click, and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the URL
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('API report generation failed, falling back to local generation:', error);
      
      try {
        console.log(predictionResult);
        const doc = new jsPDF();
        
        // Custom Styles
        const titleStyle = { fontSize: 24, textColor: [26, 54, 93] }; // Stroke Risk Report Title
        const headingStyle = { fontSize: 16, textColor: [44, 82, 130] }; // Heading for Sections
        const textStyle = { fontSize: 12, textColor: [45, 55, 72] }; // Regular text
        
        // Header - Title
        doc.setFontSize(titleStyle.fontSize);
        doc.setTextColor(titleStyle.textColor[0], titleStyle.textColor[1], titleStyle.textColor[2]);
        doc.text('Stroke Risk Assessment Report', 20, 20);
        
        // Spacer
        doc.setLineWidth(0.5);
        doc.line(20, 25, 190, 25); // Horizontal line
        
        // Patient Information Section
        doc.setFontSize(headingStyle.fontSize);
        doc.setTextColor(headingStyle.textColor[0], headingStyle.textColor[1], headingStyle.textColor[2]);
        doc.text('Patient Information', 20, 40);
        
        doc.setFontSize(textStyle.fontSize);
        doc.setTextColor(textStyle.textColor[0], textStyle.textColor[1], textStyle.textColor[2]);
        doc.text(`Age: ${predictionResult.age || 'N/A'}`, 30, 50);
        doc.text(`Gender: ${predictionResult.gender || 'N/A'}`, 30, 60);
        doc.text(`BMI: ${predictionResult.bmi ? predictionResult.bmi.toFixed(1) : 'N/A'}`, 30, 70);
        
        // Risk Assessment Section
        doc.setFontSize(headingStyle.fontSize);
        doc.setTextColor(headingStyle.textColor[0], headingStyle.textColor[1], headingStyle.textColor[2]);
        doc.text('Risk Assessment', 20, 100);
        
        const riskColor = predictionResult.strokePrediction ? [220, 53, 69] : [46, 125, 50];
        doc.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
        const riskStatus = predictionResult.strokePrediction ? '⚠️ High Risk - Immediate Action Required' : '✓ Low Risk - Continue Monitoring';
        doc.text(riskStatus, 30, 110);
        
        doc.setTextColor(textStyle.textColor[0], textStyle.textColor[1], textStyle.textColor[2]);
        doc.text(`Risk Score: ${predictionResult.riskScore !== undefined ? predictionResult.riskScore.toFixed(1) : 'N/A'}%`, 30, 120);
        doc.text(`Confidence Level: ${predictionResult.confidenceScore !== undefined ? predictionResult.confidenceScore.toFixed(1) : 'N/A'}%`, 30, 130);
        
        // Key Risk Factors Section
        doc.setFontSize(headingStyle.fontSize);
        doc.setTextColor(headingStyle.textColor[0], headingStyle.textColor[1], headingStyle.textColor[2]);
        doc.text('Key Risk Factors', 20, 150);
        
        predictionResult.topFeatures?.forEach((feature, index) => {
          doc.setFontSize(textStyle.fontSize);
          doc.setTextColor(textStyle.textColor[0], textStyle.textColor[1], textStyle.textColor[2]);
          doc.text(`${index + 1}. ${feature.feature}: ${feature.impact !== undefined ? feature.impact.toFixed(2) : 'N/A'}%`, 30, 160 + index * 10);
        });
      
        // Recommendations Section
        doc.setFontSize(headingStyle.fontSize);
        doc.setTextColor(headingStyle.textColor[0], headingStyle.textColor[1], headingStyle.textColor[2]);
        doc.text('Personalized Recommendations', 20, 200);
        
        predictionResult.recommendations?.forEach((rec, index) => {
          doc.setFontSize(textStyle.fontSize);
          const splitRec = doc.splitTextToSize(rec, 160); // Split long recommendations
          doc.text(splitRec, 30, 210 + index * 15);
        });
        
        // Additional Health Information - Emergency Preparedness / Preventive Measures
        doc.addPage();
        doc.setFontSize(headingStyle.fontSize);
        doc.setTextColor(headingStyle.textColor[0], headingStyle.textColor[1], headingStyle.textColor[2]);
        doc.text('Additional Health Information', 20, 20);
        
        doc.setFontSize(textStyle.fontSize);
        if (predictionResult.strokePrediction) {
          doc.text('Emergency Preparedness:', 20, 40);
          const emergencyTips = [
            '• Know the FAST signs of stroke:',
            '  - Face drooping',
            '  - Arm weakness',
            '  - Speech difficulty',
            '  - Time to call emergency services',
            '• Keep emergency contacts readily available',
            '• Have a list of current medications handy',
            '• Know your nearest stroke center location'
          ];
          emergencyTips.forEach((tip, index) => {
            doc.text(tip, 30, 60 + index * 10);
          });
        } else {
          doc.text('Preventive Measures:', 20, 40);
          const preventiveTips = [
            '• Maintain regular physical activity',
            '• Follow a balanced, heart-healthy diet',
            '• Monitor blood pressure regularly',
            '• Get adequate sleep (7-9 hours)',
            '• Manage stress through relaxation techniques',
            '• Schedule regular health check-ups',
            '• Stay hydrated',
            '• Limit alcohol consumption'
          ];
          preventiveTips.forEach((tip, index) => {
            doc.text(tip, 30, 60 + index * 10);
          });
        }
      
        // Footer
        doc.setFontSize(10);
        doc.setTextColor(128, 128, 128);
        doc.text(`Generated on ${new Date().toLocaleDateString()}`, 20, 280);
        doc.text('This report is for informational purposes only and does not substitute professional medical advice.', 20, 285);
        
        // Save the PDF
        doc.save('neuroriskx-report.pdf');
      } catch (pdfError) {
        console.error('Local PDF generation failed:', pdfError);
        alert('Failed to generate report. Please try again.');
      }
      
      
      
    } finally {
      setIsDownloading(false);
    }
  };

  const mockTimelineData = [
    { date: '2024-01', score: 65 },
    { date: '2024-02', score: 58 },
    { date: '2024-03', score: predictionResult.riskScore }
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: ThumbsUp },
    { id: 'details', label: 'Detailed Analysis', icon: AlertTriangle },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
    { id: 'trends', label: 'Trends', icon: TrendingUp }
  ];

  return (
    <div className="space-y-8">
      {/* Header with Risk Level Alert */}
      <div className={`p-4 rounded-lg ${
        predictionResult.strokePrediction
          ? 'bg-red-50 border border-red-200'
          : 'bg-green-50 border border-green-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className={`h-6 w-6 ${
              predictionResult.strokePrediction
                ? 'text-red-500'
                : 'text-green-500'
            }`} />
            <div>
              <h3 className="text-lg font-semibold">
                {predictionResult.strokePrediction
                  ? 'High Stroke Risk Detected'
                  : 'Low Stroke Risk Status'}
              </h3>
              <p className="text-sm text-gray-600">
                Confidence Level: {predictionResult.confidenceScore.toFixed(1)}%
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => generatePDF(patientData as PatientData )}
              className="flex items-center space-x-2 px-4 py-2 bg-white text-gray-700 rounded-md hover:bg-gray-50 border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-4 w-4" />
              <span>{isDownloading ? 'Downloading...' : 'Download Report'}</span>
            </button>
            <button
              onClick={() => {/* Share functionality */}}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group inline-flex items-center px-1 py-4 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className={`-ml-0.5 mr-2 h-5 w-5 ${
                  activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                }`} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Risk Score</h3>
              <div className="relative pt-1">
                <div className="flex mb-2 items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                      Current Risk
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold inline-block text-blue-600">
                      {predictionResult.riskScore}%
                    </span>
                  </div>
                </div>
                <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-200">
                  <div
                    style={{ width: `${predictionResult.riskScore}%` }}
                    className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500"
                  ></div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Key Factors</h3>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={predictionResult.topFeatures}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="feature" />
                  <PolarRadiusAxis />
                  <Radar
                    name="Impact"
                    dataKey="impact"
                    stroke="#3B82F6"
                    fill="#3B82F6"
                    fillOpacity={0.6}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'details' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">Feature Impact Analysis</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={predictionResult.topFeatures}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="feature" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="impact" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">Risk Score Timeline</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={mockTimelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Risk Factors Trend</h3>
              <div className="space-y-4">
                {predictionResult.topFeatures.map((feature, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600">
                        {feature.feature}
                      </span>
                      <span className="text-sm font-medium text-blue-600">
                        {feature.impact}%
                      </span>
                    </div>
                    <div className="relative pt-1">
                      <div className="overflow-hidden h-2 text-xs flex rounded bg-blue-200">
                        <div
                          style={{ width: `${feature.impact}%` }}
                          className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500"
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Recommendations</h3>
              <div className="space-y-4">
                {predictionResult.recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg bg-blue-50 border border-blue-100"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-blue-600 font-semibold">
                            {index + 1}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">{rec}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};