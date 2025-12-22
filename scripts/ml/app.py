"""
ml/app.py
Enhanced FastAPI inference server for nutrient deficiency prediction
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import numpy as np
import logging

# Use relative imports when running as package
try:
    from .model_utils import (
        load_model_and_scaler, 
        preprocess_input, 
        interpret_predictions, 
        generate_recommendations,
        get_deficiency_summary,
        DEFICIENCY_INFO
    )
except ImportError:
    from model_utils import (
        load_model_and_scaler, 
        preprocess_input, 
        interpret_predictions, 
        generate_recommendations,
        get_deficiency_summary,
        DEFICIENCY_INFO
    )

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Nutrient Analyzer - ML Service",
    description="Enhanced ML service for nutrient deficiency prediction with Ayurvedic recommendations",
    version="2.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class MealRequest(BaseModel):
    calories: float
    protein: float
    carbs: float
    fat: float
    iron: Optional[float] = 5.0
    vitaminC: Optional[float] = 30.0
    calcium: Optional[float] = 300.0
    vitaminD: Optional[float] = 10.0
    vitaminB12: Optional[float] = 2.0
    fiber: Optional[float] = 10.0
    omega3: Optional[float] = 1.5
    magnesium: Optional[float] = 300.0
    age: Optional[int] = 30
    gender: Optional[int] = 0
    bmi: Optional[float] = 24.0
    activityLevel: Optional[str] = "moderate"
    dosha: Optional[str] = "VATA"

class PredictionResponse(BaseModel):
    probabilities: dict
    risk_assessment: dict
    suggestions: list
    confidence_scores: dict
    summary: dict

class BatchMealRequest(BaseModel):
    meals: List[MealRequest]

# Global model components
model = None
scaler = None
feature_info = None

@app.on_event("startup")
async def load_model():
    """Load model components on startup"""
    global model, scaler, feature_info
    try:
        model, scaler, feature_info = load_model_and_scaler()
        logger.info("✓ Model loaded successfully")
        logger.info(f"  Deficiency types: {feature_info.get('output_labels', [])}")
    except Exception as e:
        logger.warning(f"⚠ Model not loaded (may need training): {e}")

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "AI Nutrient Analyzer ML Service v2.0",
        "status": "healthy",
        "model_loaded": model is not None,
        "deficiency_types": list(DEFICIENCY_INFO.keys())
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "scaler_loaded": scaler is not None,
        "feature_info_loaded": feature_info is not None,
        "version": "2.0.0"
    }

@app.get("/deficiency-types")
async def get_deficiency_types():
    """Get information about tracked deficiency types"""
    return {
        "deficiencies": DEFICIENCY_INFO,
        "count": len(DEFICIENCY_INFO)
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict(meal: MealRequest):
    """
    Predict nutrient deficiency probabilities for a given meal
    """
    if model is None or scaler is None or feature_info is None:
        raise HTTPException(
            status_code=503, 
            detail="Model not loaded. Please train the model first using train.py"
        )
    
    try:
        # Preprocess input
        x = preprocess_input(meal.dict(), scaler, feature_info)
        
        # Make prediction
        predictions = model.predict(x, verbose=0)
        
        # Interpret results
        interpreted = interpret_predictions(predictions, feature_info)
        
        # Generate recommendations
        suggestions = generate_recommendations(predictions, meal.dict(), feature_info)
        
        # Get summary
        summary = get_deficiency_summary(predictions, feature_info)
        
        # Build response
        probabilities = {
            label: data['probability'] 
            for label, data in interpreted.items()
        }
        
        risk_assessment = {
            label: data['risk_level'] 
            for label, data in interpreted.items()
        }
        
        confidence_scores = {
            label: data['confidence'] 
            for label, data in interpreted.items()
        }
        
        return PredictionResponse(
            probabilities=probabilities,
            risk_assessment=risk_assessment,
            suggestions=suggestions,
            confidence_scores=confidence_scores,
            summary=summary
        )
        
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.post("/batch-predict")
async def batch_predict(request: BatchMealRequest):
    """Predict deficiencies for multiple meals"""
    if model is None or scaler is None or feature_info is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        results = []
        
        for i, meal in enumerate(request.meals):
            try:
                x = preprocess_input(meal.dict(), scaler, feature_info)
                predictions = model.predict(x, verbose=0)
                interpreted = interpret_predictions(predictions, feature_info)
                summary = get_deficiency_summary(predictions, feature_info)
                
                results.append({
                    "meal_index": i,
                    "probabilities": {k: v['probability'] for k, v in interpreted.items()},
                    "risk_assessment": {k: v['risk_level'] for k, v in interpreted.items()},
                    "overall_score": summary['overall_score'],
                    "status": "success"
                })
                
            except Exception as e:
                results.append({
                    "meal_index": i,
                    "error": str(e),
                    "status": "error"
                })
        
        # Calculate aggregate statistics
        successful = [r for r in results if r["status"] == "success"]
        avg_score = np.mean([r['overall_score'] for r in successful]) if successful else 0
        
        return {
            "results": results,
            "summary": {
                "total": len(request.meals),
                "successful": len(successful),
                "failed": len(results) - len(successful),
                "average_nutrition_score": round(avg_score, 1)
            }
        }
        
    except Exception as e:
        logger.error(f"Batch prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/weekly-analysis")
async def weekly_analysis(request: BatchMealRequest):
    """Analyze a week of meals and provide comprehensive insights"""
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        all_probs = []
        daily_scores = []
        
        for meal in request.meals:
            x = preprocess_input(meal.dict(), scaler, feature_info)
            predictions = model.predict(x, verbose=0)
            all_probs.append(predictions[0])
            summary = get_deficiency_summary(predictions, feature_info)
            daily_scores.append(summary['overall_score'])
        
        # Average probabilities across all meals
        avg_probs = np.mean(all_probs, axis=0)
        labels = feature_info.get('output_labels', list(DEFICIENCY_INFO.keys()))
        
        # Identify top concerns
        top_concerns = sorted(
            [(labels[i], float(avg_probs[i])) for i in range(len(labels))],
            key=lambda x: x[1],
            reverse=True
        )[:3]
        
        return {
            "analysis_period": f"{len(request.meals)} meals",
            "average_nutrition_score": round(np.mean(daily_scores), 1),
            "score_trend": "improving" if daily_scores[-1] > daily_scores[0] else "declining",
            "top_concerns": [
                {"deficiency": name, "avg_risk": round(prob * 100, 1)} 
                for name, prob in top_concerns
            ],
            "daily_scores": daily_scores,
            "recommendations": generate_recommendations(
                np.array([avg_probs]), 
                request.meals[-1].dict() if request.meals else {}, 
                feature_info
            )
        }
        
    except Exception as e:
        logger.error(f"Weekly analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
