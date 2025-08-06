from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi import BackgroundTasks
import pickle
import joblib
import numpy as np
import pandas as pd
from pydantic import BaseModel, validator
import os
from pathlib import Path
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import io
from pydantic import BaseModel, Field
from typing import Literal

# Define input schema
class PredictionInput(BaseModel):
    age: int = Field(..., gt=0, le=120)  # Ensuring realistic age limits
    gender: Literal['male', 'female']
    bmi: float = Field(..., gt=0)  # Ensuring BMI is positive
    hypertension: bool
    heart_disease: bool
    ever_married: Literal["yes", "no"]
    work_type: Literal['private', 'self-employed', 'govt_job', 'children', 'never_worked']
    residence_type: Literal['urban', 'rural']
    avg_glucose_level: float = Field(..., gt=0)  # Ensuring positive glucose levels
    smoking_status: Literal['formerly_smoked', 'never_smoked', 'smokes', 'unknown']

    # Convert ever_married from "yes"/"no" to boolean (1/0)
    @validator("ever_married")
    def convert_ever_married(cls, v):
        return 1 if v == "yes" else 0


# Initialize FastAPI app
app = FastAPI(title="NeuroRiskX API", version="1.0.0")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials = True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model and scaler paths
BASE_DIR = Path(os.path.abspath(os.path.dirname(__file__)))
MODEL_PATH = BASE_DIR / "dt.sav"
SCALER_PATH = BASE_DIR / "scaler.pkl"

def encode_categorical_features(input_data: PredictionInput) -> np.ndarray:
    """Encode categorical features into numerical format for model prediction."""

    # Gender encoding
    gender_male = 1 if input_data.gender == 'male' else 0

    # Work type encoding
    work_type_map = {
        'private': 0,
        'self-employed': 1,
        'govt_job': 2,
        'children': 3,
        'never_worked': 4
    }
    work_type = work_type_map[input_data.work_type]

    # Residence type encoding
    residence_type = 1 if input_data.residence_type == 'urban' else 0

    # Smoking status encoding
    smoking_status_map = {
        'formerly_smoked': 0,
        'never_smoked': 1,
        'smokes': 2,
        'unknown': 3
    }
    smoking_status = smoking_status_map[input_data.smoking_status]

    # Convert boolean values to integers (1 for True, 0 for False)
    hypertension = int(input_data.hypertension)
    heart_disease = int(input_data.heart_disease)
    ever_married = int(input_data.ever_married)  # Already converted in @validator

    return np.array([
        gender_male,
        input_data.age,
        hypertension,
        heart_disease,
        ever_married,
        work_type,
        residence_type,
        input_data.avg_glucose_level,
        input_data.bmi,
        smoking_status
    ]).reshape(1, -1).astype(float)  # Ensure numerical stability


def load_model_and_scaler():
    """Load the trained model and scaler with error handling."""
    try:
        if not MODEL_PATH.exists() or not SCALER_PATH.exists():
            raise FileNotFoundError("Model or scaler file not found in the expected directory.")

        print("Loading model and scaler...")
        model = joblib.load(MODEL_PATH)

        with open(SCALER_PATH, 'rb') as scaler_file:
            scaler = pickle.load(scaler_file)

        print("Model and scaler loaded successfully!")
        return model, scaler
    except Exception as e:
        print(f"Error loading model or scaler: {str(e)}")
        return None, None


# Load model and scaler
model, scaler = load_model_and_scaler()

def generate_feature_importance(features: np.ndarray, feature_names: list) -> list:
    """Generate feature importance if model supports it."""
    if hasattr(model, 'feature_importances_'):
        importances = model.feature_importances_
        #build a list of features importance
        feature_importance = [
            {"feature": name, "impact": float(imp * 100)}
            for name, imp in zip(feature_names, importances)
        ]
        return sorted(feature_importance, key=lambda x: x['impact'], reverse=True)[:5]
    
    # Fallback feature importance
    return [
        {"feature": "Age", "impact": 30.0},
        {"feature": "Average Glucose Level", "impact": 25.0},
        {"feature": "BMI", "impact": 20.0},
        {"feature": "Hypertension", "impact": 15.0},
        {"feature": "Heart Disease", "impact": 10.0}
    ]

def generate_recommendations(input_data: PredictionInput, risk_factors: list, is_high_risk: bool) -> list:
    """Generate personalized recommendations based on risk factors."""
    recommendations = []
    
    if is_high_risk:
        recommendations.append("URGENT: Immediate medical consultation is strongly recommended.")
        recommendations.append("Schedule an appointment with a neurologist as soon as possible.")
    
    # Add specific recommendations based on risk factors
    if input_data.hypertension:
        recommendations.append("Monitor blood pressure daily and maintain a low-sodium diet.")
    
    if input_data.avg_glucose_level > 140:
        recommendations.append("Schedule regular diabetes screenings and maintain a balanced diet.")
    
    if input_data.bmi > 25:
        recommendations.append("Consider a structured weight management program.")
    
    if input_data.smoking_status == "smokes":
        recommendations.append("Quit smoking - consider nicotine replacement therapy or cessation programs.")
    
    # Add general recommendations
    recommendations.extend([
        "Maintain regular physical activity (at least 150 minutes per week).",
        "Follow a Mediterranean or DASH diet plan.",
        "Ensure 7-9 hours of quality sleep each night.",
        "Practice stress management techniques."
    ])
    
    return recommendations[:8]  # Return top 8 most relevant recommendations

@app.post("/predict")
async def predict_stroke_risk(input_data: PredictionInput):
    if model is None or scaler is None:
        raise HTTPException(
            status_code=503,
            detail="Model or scaler not loaded. Please check server logs."
        )
    
    try:
        # Encode and transform features
        features = encode_categorical_features(input_data)
        scaled_features = scaler.transform(features)
        
        # Make prediction
        try:
            probabilities = model.predict_proba(scaled_features)
            stroke_probability = probabilities[0][1]
            
            stroke_prediction = stroke_probability > 0.5
            risk_score = stroke_probability * 100
            confidence_score = max(stroke_probability, 1 - stroke_probability) * 100
            
            # Generate feature importance
            feature_names = [
                'gender', 'age', 'hypertension', 'Heart Disease', 'Ever Married',
                'Work Type', 'Residence Type', 'Glucose Level', 'BMI', 'Smoking Status'
            ]
            top_features = generate_feature_importance(scaled_features, feature_names)
            
            # Generate recommendations
            recommendations = generate_recommendations(input_data, top_features, stroke_prediction)
            
            return {
                "stroke_prediction": bool(stroke_prediction),
                "risk_score": float(risk_score),
                "confidence_score": float(confidence_score),
                "top_features": top_features,
                "recommendations": recommendations,
                "age": input_data.age,
                "bmi": input_data.bmi,
                "avg_glucose_level": input_data.avg_glucose_level,
                "gender": input_data.gender
            }
            
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"Prediction error: {str(e)}"
            )
            
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing input: {str(e)}"
        )

@app.get("/health")
async def health_check():
    """Health check endpoint to verify API status"""
    return {
        "status": "healthy",
        "model_loaded": model is not None and scaler is not None,
        "version": "1.0.0"
    }
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)