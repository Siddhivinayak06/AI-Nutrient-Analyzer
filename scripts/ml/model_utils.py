"""
ml/model_utils.py
Enhanced helper functions for model preprocessing and inference
"""

import os
import numpy as np
import joblib
import tensorflow as tf

MODEL_DIR = os.path.join(os.path.dirname(__file__), "model_saved")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.joblib")
FEATURE_INFO_PATH = os.path.join(MODEL_DIR, "feature_info.joblib")

# Deficiency information for recommendations
DEFICIENCY_INFO = {
    "iron_def": {
        "name": "Iron Deficiency",
        "symptoms": ["fatigue", "weakness", "pale skin", "shortness of breath"],
        "foods": ["spinach", "lentils", "red meat", "pumpkin seeds", "tofu", "quinoa"],
        "tip": "Pair iron-rich foods with vitamin C for better absorption."
    },
    "vitc_def": {
        "name": "Vitamin C Deficiency",
        "symptoms": ["slow wound healing", "fatigue", "dry skin", "easy bruising"],
        "foods": ["oranges", "bell peppers", "strawberries", "amla", "guava", "kiwi"],
        "tip": "Fresh fruits are more effective than supplements."
    },
    "protein_def": {
        "name": "Protein Deficiency",
        "symptoms": ["muscle loss", "slow metabolism", "fatigue", "hair loss"],
        "foods": ["legumes", "nuts", "eggs", "greek yogurt", "chicken", "fish"],
        "tip": "Distribute protein intake throughout the day for optimal absorption."
    },
    "calcium_def": {
        "name": "Calcium Deficiency",
        "symptoms": ["weak bones", "muscle cramps", "brittle nails", "dental problems"],
        "foods": ["dairy", "fortified plant milk", "leafy greens", "sesame seeds", "almonds"],
        "tip": "Vitamin D helps your body absorb calcium effectively."
    },
    "vitd_def": {
        "name": "Vitamin D Deficiency",
        "symptoms": ["bone pain", "muscle weakness", "fatigue", "mood changes"],
        "foods": ["fatty fish", "egg yolks", "fortified milk", "mushrooms"],
        "tip": "Get 15-20 minutes of sunlight daily when possible."
    },
    "vitb12_def": {
        "name": "Vitamin B12 Deficiency",
        "symptoms": ["fatigue", "numbness", "memory issues", "balance problems"],
        "foods": ["meat", "fish", "dairy", "fortified cereals", "nutritional yeast"],
        "tip": "Vegetarians should consider B12 supplements or fortified foods."
    },
    "fiber_def": {
        "name": "Fiber Deficiency",
        "symptoms": ["constipation", "blood sugar spikes", "hunger", "high cholesterol"],
        "foods": ["whole grains", "vegetables", "fruits", "beans", "oats", "chia seeds"],
        "tip": "Increase fiber gradually and drink plenty of water."
    },
    "omega3_def": {
        "name": "Omega-3 Deficiency",
        "symptoms": ["dry skin", "brittle hair", "fatigue", "poor concentration"],
        "foods": ["walnuts", "flax seeds", "chia seeds", "fatty fish", "algae oil"],
        "tip": "Reduces inflammation and balances Pitta dosha."
    },
    "magnesium_def": {
        "name": "Magnesium Deficiency",
        "symptoms": ["muscle cramps", "insomnia", "anxiety", "fatigue"],
        "foods": ["dark chocolate", "nuts", "seeds", "leafy greens", "whole grains"],
        "tip": "Calms Vata and supports restful sleep."
    }
}

DOSHA_RECOMMENDATIONS = {
    "VATA": {
        "general": "Focus on warm, cooked, moist foods. Eat at regular times. Include healthy fats like ghee and nuts.",
        "iron": "Iron-rich foods cooked with warming spices like ginger, cumin, and turmeric work well for Vata.",
        "protein": "Warm dals, soups with legumes, and nut milks are ideal protein sources.",
        "digestion": "Avoid cold, dry, or raw foods. Favor sweet, sour, and salty tastes."
    },
    "PITTA": {
        "general": "Favor cooling foods and reduce spicy, acidic items. Include sweet, bitter, and astringent tastes.",
        "vitc": "Focus on cooling vitamin C sources like sweet fruits, cucumber, and coconut water.",
        "protein": "Lighter proteins like legumes, tofu, and small amounts of chicken are best.",
        "digestion": "Avoid excessive oil, spices, and fermented foods. Eat cooling foods.",
        "omega3": "Cooling omega-3 sources like flax seeds, chia seeds, and fatty fish (in moderation) are good for Pitta.",
        "magnesium": "Magnesium-rich foods like leafy greens and dark chocolate (in moderation) help calm Pitta."
    },
    "KAPHA": {
        "general": "Choose light, warm, and spicy foods. Reduce heavy, oily, and sweet foods.",
        "protein": "Light proteins like lentils, beans with spices, and lean meats are ideal.",
        "fiber": "Increase fiber with vegetables and whole grains. Favor bitter and astringent tastes.",
        "digestion": "Stimulate digestion with ginger, pepper, and warm spices.",
        "omega3": "Light omega-3 sources like flax seeds and chia seeds are good. Avoid excessive oily fish.",
        "magnesium": "Magnesium from leafy greens and legumes helps stimulate Kapha's metabolism."
    }
}

def load_model_and_scaler():
    """Load the trained model, scaler, and feature info"""
    try:
        model = tf.keras.models.load_model(os.path.join(MODEL_DIR, "model.keras"))
        scaler = joblib.load(SCALER_PATH)
        feature_info = joblib.load(FEATURE_INFO_PATH)
        return model, scaler, feature_info
    except Exception as e:
        raise RuntimeError(f"Failed to load model components: {e}")

def preprocess_input(payload, scaler, feature_info):
    """
    Preprocess input payload for model prediction with enhanced features
    """
    # Dosha mapping
    dosha_map = {"VATA": 0, "PITTA": 1, "KAPHA": 2}
    dosha = payload.get("dosha", "VATA")
    dosha_idx = dosha_map.get(dosha.upper(), 0) if isinstance(dosha, str) else int(dosha)
    
    # Activity level mapping
    activity_map = {"sedentary": 0, "light": 1, "moderate": 2, "very_active": 3}
    activity = payload.get("activityLevel", "moderate")
    if isinstance(activity, str):
        activity_idx = activity_map.get(activity.lower(), 2)
    else:
        activity_idx = int(activity)
    
    # Age group
    age = float(payload.get("age", 30))
    if age < 26:
        age_group = 0
    elif age < 41:
        age_group = 1
    elif age < 56:
        age_group = 2
    else:
        age_group = 3
    
    # Extract numeric features
    calories = float(payload.get("calories", 500))
    protein = float(payload.get("protein", 30))
    carbs = float(payload.get("carbs", 60))
    fat = float(payload.get("fat", 20))
    iron = float(payload.get("iron", 5))
    vitaminC = float(payload.get("vitaminC", 30))
    calcium = float(payload.get("calcium", 300))
    vitaminD = float(payload.get("vitaminD", 10))
    vitaminB12 = float(payload.get("vitaminB12", 2))
    fiber = float(payload.get("fiber", 10))
    omega3 = float(payload.get("omega3", 1.5))
    magnesium = float(payload.get("magnesium", 300))
    gender = float(payload.get("gender", 0))
    bmi = float(payload.get("bmi", 24))
    
    # Numeric features array
    numeric_features = np.array([
        calories, protein, carbs, fat, iron, vitaminC, 
        calcium, vitaminD, vitaminB12, fiber, omega3, magnesium,
        age, gender, bmi, float(activity_idx)
    ], dtype=np.float32).reshape(1, -1)
    
    # Scale numeric features
    x_numeric_scaled = scaler.transform(numeric_features)
    
    # Engineered features
    total_macros = protein + carbs + fat + 0.001
    protein_ratio = protein / total_macros
    carb_ratio = carbs / total_macros
    fat_ratio = fat / total_macros
    cal_per_protein = calories / (protein + 0.1)
    
    engineered = np.array([
        protein_ratio, carb_ratio, fat_ratio, cal_per_protein
    ], dtype=np.float32).reshape(1, -1)
    
    # One-hot encodings
    age_ohe = np.zeros(4, dtype=np.float32)
    age_ohe[age_group] = 1
    
    dosha_ohe = np.zeros(3, dtype=np.float32)
    dosha_ohe[dosha_idx] = 1
    
    activity_ohe = np.zeros(4, dtype=np.float32)
    activity_ohe[activity_idx] = 1
    
    # Combine all features
    x_full = np.concatenate([
        x_numeric_scaled,
        engineered,
        age_ohe.reshape(1, -1),
        dosha_ohe.reshape(1, -1),
        activity_ohe.reshape(1, -1)
    ], axis=1)
    
    return x_full

def interpret_predictions(predictions, feature_info):
    """Interpret model predictions with detailed risk assessment"""
    pred_probs = predictions[0]
    labels = feature_info.get('output_labels', list(DEFICIENCY_INFO.keys()))
    
    results = {}
    for i, label in enumerate(labels):
        if i < len(pred_probs):
            prob = float(pred_probs[i])
            results[label] = {
                'probability': prob,
                'risk_level': get_risk_level(prob),
                'confidence': get_confidence_level(prob),
                'name': DEFICIENCY_INFO.get(label, {}).get('name', label),
                'symptoms': DEFICIENCY_INFO.get(label, {}).get('symptoms', [])
            }
    
    return results

def get_risk_level(probability):
    """Convert probability to risk level"""
    if probability < 0.25:
        return "low"
    elif probability < 0.5:
        return "moderate"
    elif probability < 0.75:
        return "high"
    else:
        return "critical"

def get_confidence_level(probability):
    """Assess prediction confidence"""
    distance = abs(probability - 0.5)
    if distance > 0.4:
        return "high"
    elif distance > 0.25:
        return "medium"
    else:
        return "low"

def generate_recommendations(predictions, payload, feature_info):
    """Generate comprehensive personalized recommendations"""
    recommendations = []
    interpreted = interpret_predictions(predictions, feature_info)
    
    # Get dosha
    dosha = payload.get('dosha', 'VATA')
    if isinstance(dosha, int):
        dosha = ['VATA', 'PITTA', 'KAPHA'][dosha]
    dosha = dosha.upper()
    
    # Priority recommendations based on risk level
    high_risk = []
    moderate_risk = []
    
    for label, data in interpreted.items():
        risk = data['risk_level']
        info = DEFICIENCY_INFO.get(label, {})
        
        if risk in ['high', 'critical']:
            high_risk.append({
                'deficiency': info.get('name', label),
                'foods': info.get('foods', [])[:4],
                'tip': info.get('tip', '')
            })
        elif risk == 'moderate':
            moderate_risk.append({
                'deficiency': info.get('name', label),
                'foods': info.get('foods', [])[:3]
            })
    
    # Format recommendations
    if high_risk:
        recommendations.append("⚠️ **Priority Nutrients:**")
        for item in high_risk[:3]:
            foods_str = ", ".join(item['foods'])
            recommendations.append(f"• {item['deficiency']}: Include {foods_str}. {item['tip']}")
    
    if moderate_risk:
        recommendations.append("\n📊 **Monitor These:**")
        for item in moderate_risk[:2]:
            foods_str = ", ".join(item['foods'])
            recommendations.append(f"• {item['deficiency']}: Consider adding {foods_str}")
    
    # Dosha-specific advice
    dosha_advice = DOSHA_RECOMMENDATIONS.get(dosha, {})
    if dosha_advice:
        recommendations.append(f"\n🌿 **{dosha} Dosha Tips:**")
        recommendations.append(f"• {dosha_advice.get('general', '')}")
        
        # Specific dosha advice based on deficiencies
        for label, data in interpreted.items():
            if data['risk_level'] in ['moderate', 'high', 'critical']:
                key = label.replace('_def', '')
                if key in dosha_advice:
                    recommendations.append(f"• {dosha_advice[key]}")
                    break
    
    return recommendations

def get_deficiency_summary(predictions, feature_info):
    """Get a quick summary of deficiency risks"""
    interpreted = interpret_predictions(predictions, feature_info)
    
    summary = {
        'high_risk': [],
        'moderate_risk': [],
        'low_risk': [],
        'overall_score': 0
    }
    
    for label, data in interpreted.items():
        item = {'name': data['name'], 'probability': data['probability']}
        
        if data['risk_level'] in ['high', 'critical']:
            summary['high_risk'].append(item)
        elif data['risk_level'] == 'moderate':
            summary['moderate_risk'].append(item)
        else:
            summary['low_risk'].append(item)
    
    # Calculate overall nutrition score (inverse of risk)
    avg_prob = np.mean([d['probability'] for d in interpreted.values()])
    summary['overall_score'] = int((1 - avg_prob) * 100)
    
    return summary
