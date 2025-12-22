"""
ml/train.py

Enhanced TensorFlow model for nutrient deficiency prediction.
Supports both USDA food composition format and custom CSV formats.
"""

import os
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.utils.class_weight import compute_class_weight
import joblib
import tensorflow as tf
from tensorflow.keras import layers, Model

MODEL_DIR = os.path.join(os.path.dirname(__file__), "model_saved")
os.makedirs(MODEL_DIR, exist_ok=True)

# Deficiency types to predict
DEFICIENCY_TYPES = [
    "iron_def", 
    "vitc_def", 
    "protein_def", 
    "calcium_def",
    "vitd_def",
    "vitb12_def",
    "fiber_def",
    "omega3_def",
    "magnesium_def"
]

# Column mappings for USDA format
USDA_COLUMN_MAP = {
    "Data.Kilocalories": "calories",
    "Data.Protein": "protein",
    "Data.Carbohydrate": "carbs",
    "Data.Fat.Total Lipid": "fat",
    "Data.Major Minerals.Iron": "iron",
    "Data.Vitamins.Vitamin C": "vitaminC",
    "Data.Major Minerals.Calcium": "calcium",
    "Data.Vitamins.Vitamin A - IU": "vitaminD",  # Using Vitamin A as proxy
    "Data.Vitamins.Vitamin B12": "vitaminB12",
    "Data.Fiber": "fiber",
    "Data.Fat.Monounsaturated Fat": "omega3", # Using monounsaturated as proxy if poly isn't clear
    "Data.Major Minerals.Magnesium": "magnesium",
}

def load_usda_dataset(csv_path):
    """Load and process USDA format CSV file"""
    print(f"Loading USDA format dataset from: {csv_path}")
    df = pd.read_csv(csv_path)
    
    print(f"Original columns: {len(df.columns)}")
    print(f"Original rows: {len(df)}")
    
    # Rename columns to standard format
    rename_map = {}
    for usda_col, standard_col in USDA_COLUMN_MAP.items():
        if usda_col in df.columns:
            rename_map[usda_col] = standard_col
    
    df = df.rename(columns=rename_map)
    
    # Keep only the columns we need
    needed_cols = ["calories", "protein", "carbs", "fat", "iron", "vitaminC", 
                   "calcium", "vitaminD", "vitaminB12", "fiber", "omega3", "magnesium"]
    
    # Check which columns exist
    existing_cols = [c for c in needed_cols if c in df.columns]
    missing_cols = [c for c in needed_cols if c not in df.columns]
    
    print(f"Found columns: {existing_cols}")
    if missing_cols:
        print(f"Missing columns (will use defaults): {missing_cols}")
    
    # Create a new dataframe with only needed columns
    new_df = pd.DataFrame()
    for col in needed_cols:
        if col in df.columns:
            new_df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)
        else:
            # Default values for missing columns
            new_df[col] = 0
    
    # Remove rows with zero calories (invalid entries)
    new_df = new_df[new_df['calories'] > 0]
    
    print(f"Valid food entries: {len(new_df)}")
    
    return new_df

def generate_meal_samples(food_df, n_samples=20000):
    """Generate meal samples by combining foods and adding user demographics"""
    print(f"Generating {n_samples} meal samples from {len(food_df)} foods...")
    
    rng = np.random.RandomState(42)
    
    meals = []
    for _ in range(n_samples):
        # Randomly select 1-4 foods for a meal
        n_foods = rng.randint(1, 5)
        food_indices = rng.choice(len(food_df), n_foods, replace=False)
        
        # Sum nutrients from selected foods (with portion sizes)
        meal = {col: 0 for col in food_df.columns}
        for idx in food_indices:
            portion = rng.uniform(0.3, 1.5)  # Portion size multiplier
            for col in food_df.columns:
                meal[col] += food_df.iloc[idx][col] * portion
        
        # Add user demographics
        meal['age'] = rng.randint(18, 75)
        meal['gender'] = rng.randint(0, 2)  # 0=female, 1=male
        meal['bmi'] = rng.normal(25, 5).clip(16, 45)
        meal['activity_level'] = rng.randint(0, 4)
        meal['dosha'] = rng.randint(0, 3)
        
        meals.append(meal)
    
    return pd.DataFrame(meals)

def generate_deficiency_labels(df):
    """Generate deficiency labels based on nutrient thresholds"""
    print("Generating deficiency labels...")
    rng = np.random.RandomState(42)
    n = len(df)
    
    # Add some noise to make thresholds more realistic
    noise = rng.normal(0, 1, n)
    
    # Iron deficiency: higher threshold for females
    iron_threshold = np.where(df['gender'] == 0, 12, 8)
    df['iron_def'] = (df['iron'] < (iron_threshold + noise * 2)).astype(int)
    
    # Vitamin C deficiency
    df['vitc_def'] = (df['vitaminC'] < (25 + noise * 5)).astype(int)
    
    # Protein deficiency: based on activity level
    protein_need = np.where(df['activity_level'] >= 2, 60, 45) + (df['gender'] * 10)
    df['protein_def'] = (df['protein'] < (protein_need + noise * 8)).astype(int)
    
    # Calcium deficiency: higher need for older adults
    calcium_threshold = np.where(df['age'] > 50, 700, 500)
    df['calcium_def'] = (df['calcium'] < (calcium_threshold + noise * 100)).astype(int)
    
    # Vitamin D deficiency
    df['vitd_def'] = (df['vitaminD'] < (400 + noise * 50)).astype(int)
    
    # Vitamin B12 deficiency
    df['vitb12_def'] = (df['vitaminB12'] < (1.5 + noise * 0.3)).astype(int)
    
    # Fiber deficiency
    fiber_threshold = np.where(df['gender'] == 0, 18, 25)
    df['fiber_def'] = (df['fiber'] < (fiber_threshold + noise * 3)).astype(int)

    # Omega-3 deficiency (simulated)
    df['omega3_def'] = (df['omega3'] < (1.5 + noise * 0.5)).astype(int)

    # Magnesium deficiency
    df['magnesium_def'] = (df['magnesium'] < (300 + noise * 50)).astype(int)
    
    # Print class distributions
    print("\nClass distributions:")
    for col in DEFICIENCY_TYPES:
        pos_rate = df[col].mean() * 100
        print(f"  {col}: {pos_rate:.1f}% positive")
    
    return df

def load_dataset(csv_path=None):
    """Load dataset from CSV or generate synthetic data"""
    
    # Check for USDA format files in model_saved directory
    usda_paths = [
        os.path.join(MODEL_DIR, "food.csv"),
        os.path.join(MODEL_DIR, "food1.csv"),
        csv_path
    ]
    
    for path in usda_paths:
        if path and os.path.exists(path):
            try:
                # Check if it's USDA format (has specific columns)
                df_check = pd.read_csv(path, nrows=1)
                if "Data.Kilocalories" in df_check.columns or "Data.Protein" in df_check.columns:
                    # USDA format detected
                    food_df = load_usda_dataset(path)
                    df = generate_meal_samples(food_df, n_samples=25000)
                    df = generate_deficiency_labels(df)
                    return df
                elif "calories" in df_check.columns and "iron_def" in df_check.columns:
                    # Already in training format
                    print(f"Loading pre-formatted dataset from: {path}")
                    return pd.read_csv(path)
            except Exception as e:
                print(f"Could not load {path}: {e}")
                continue
    
    # Fallback: generate synthetic data
    print("No valid dataset found. Generating synthetic data...")
    return generate_synthetic_data()

def generate_synthetic_data(n=20000):
    """Generate synthetic training data"""
    print(f"Generating {n} synthetic samples...")
    rng = np.random.RandomState(42)
    
    # Generate realistic nutrient values
    calories = rng.normal(650, 250, n).clip(100, 3500)
    protein = (calories * 0.06 + rng.normal(10, 15, n)).clip(5, 200)
    carbs = (calories * 0.12 + rng.normal(20, 30, n)).clip(10, 500)
    fat = (calories * 0.04 + rng.normal(5, 10, n)).clip(2, 150)
    iron = rng.lognormal(2.0, 0.5, n).clip(0.5, 40)
    vitaminC = rng.lognormal(3.5, 0.6, n).clip(2, 300)
    calcium = rng.lognormal(5.5, 0.5, n).clip(50, 2000)
    vitaminD = rng.lognormal(5.5, 0.8, n).clip(0, 4000)
    vitaminB12 = rng.lognormal(0.8, 0.6, n).clip(0, 20)
    fiber = rng.normal(15, 8, n).clip(2, 50)
    omega3 = rng.lognormal(0.5, 0.4, n).clip(0, 5)
    magnesium = rng.normal(250, 80, n).clip(50, 600)
    age = rng.randint(18, 75, n)
    gender = rng.randint(0, 2, n)
    bmi = rng.normal(24, 4, n).clip(16, 45)
    activity_level = rng.randint(0, 4, n)
    dosha = rng.randint(0, 3, n)
    
    df = pd.DataFrame({
        "calories": calories, "protein": protein, "carbs": carbs, "fat": fat,
        "iron": iron, "vitaminC": vitaminC, "calcium": calcium,
        "vitaminD": vitaminD, "vitaminB12": vitaminB12, "fiber": fiber,
        "omega3": omega3, "magnesium": magnesium,
        "age": age, "gender": gender, "bmi": bmi,
        "activity_level": activity_level, "dosha": dosha
    })
    
    return generate_deficiency_labels(df)

def prepare_features(df):
    """Prepare features with enhanced feature engineering"""
    numeric_cols = [
        "calories", "protein", "carbs", "fat", 
        "iron", "vitaminC", "calcium", "vitaminD", "vitaminB12", "fiber", "omega3", "magnesium",
        "age", "gender", "bmi", "activity_level"
    ]
    
    # Ensure all columns exist
    for col in numeric_cols:
        if col not in df.columns:
            df[col] = 0
    
    X_numeric = df[numeric_cols].values.astype(np.float32)
    
    # Engineered features
    total_macros = df["protein"] + df["carbs"] + df["fat"] + 0.001
    protein_ratio = (df["protein"] / total_macros).values.reshape(-1, 1)
    carb_ratio = (df["carbs"] / total_macros).values.reshape(-1, 1)
    fat_ratio = (df["fat"] / total_macros).values.reshape(-1, 1)
    cal_per_protein = (df["calories"] / (df["protein"] + 0.1)).values.reshape(-1, 1)
    
    # Age groups
    age_bins = pd.cut(df["age"], bins=[0, 25, 40, 55, 100], labels=[0, 1, 2, 3])
    age_ohe = tf.keras.utils.to_categorical(age_bins.astype(int), num_classes=4).astype(np.float32)
    
    # Dosha one-hot
    dosha_ohe = tf.keras.utils.to_categorical(df["dosha"].astype(int).clip(0, 2), num_classes=3).astype(np.float32)
    
    # Activity level one-hot
    activity_ohe = tf.keras.utils.to_categorical(df["activity_level"].astype(int).clip(0, 3), num_classes=4).astype(np.float32)
    
    X = np.concatenate([
        X_numeric,
        protein_ratio, carb_ratio, fat_ratio, cal_per_protein,
        age_ohe, dosha_ohe, activity_ohe
    ], axis=1).astype(np.float32)
    
    y = df[DEFICIENCY_TYPES].values.astype(np.float32)
    
    feature_info = {
        'numeric_features': numeric_cols,
        'engineered_features': ['protein_ratio', 'carb_ratio', 'fat_ratio', 'cal_per_protein'],
        'age_encoding': ['18-25', '26-40', '41-55', '56+'],
        'dosha_encoding': ['VATA', 'PITTA', 'KAPHA'],
        'activity_encoding': ['sedentary', 'light', 'moderate', 'very_active'],
        'output_labels': DEFICIENCY_TYPES,
        'num_numeric_features': len(numeric_cols)
    }
    
    return X, y, feature_info

def build_enhanced_model(input_dim, num_outputs):
    """Build enhanced model with residual connections"""
    inputs = layers.Input(shape=(input_dim,))
    
    x = layers.Dense(256, activation='relu')(inputs)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(0.3)(x)
    
    # Residual block 1
    res_1 = layers.Dense(128, activation='relu')(x)
    res_1 = layers.BatchNormalization()(res_1)
    res_1 = layers.Dropout(0.25)(res_1)
    res_1 = layers.Dense(128, activation='relu')(res_1)
    x_proj = layers.Dense(128)(x)
    x = layers.Add()([res_1, x_proj])
    x = layers.Activation('relu')(x)
    
    # Residual block 2
    res_2 = layers.Dense(64, activation='relu')(x)
    res_2 = layers.BatchNormalization()(res_2)
    res_2 = layers.Dropout(0.2)(res_2)
    res_2 = layers.Dense(64, activation='relu')(res_2)
    x_proj = layers.Dense(64)(x)
    x = layers.Add()([res_2, x_proj])
    x = layers.Activation('relu')(x)
    
    x = layers.Dense(32, activation='relu')(x)
    x = layers.BatchNormalization()(x)
    
    outputs = layers.Dense(num_outputs, activation='sigmoid', name='deficiency_output')(x)
    
    model = Model(inputs=inputs, outputs=outputs)
    
    model.compile(
        optimizer=tf.keras.optimizers.AdamW(learning_rate=0.001, weight_decay=0.01),
        loss=tf.keras.losses.BinaryCrossentropy(label_smoothing=0.1),
        metrics=[
            'accuracy',
            tf.keras.metrics.Precision(name='precision'),
            tf.keras.metrics.Recall(name='recall'),
            tf.keras.metrics.AUC(name='auc')
        ]
    )
    
    return model

def compute_sample_weights(y_train):
    """Compute sample weights for imbalanced classes"""
    sample_weights = np.ones(y_train.shape[0])
    
    for i in range(y_train.shape[1]):
        classes = np.unique(y_train[:, i])
        if len(classes) == 2:
            cw = compute_class_weight('balanced', classes=classes, y=y_train[:, i])
            for j, c in enumerate(classes):
                sample_weights[y_train[:, i] == c] *= cw[j]
    
    sample_weights = sample_weights / sample_weights.mean()
    return sample_weights

def main(csv_path=None, epochs=100):
    """Main training function"""
    print("=" * 60)
    print("Enhanced ML Model Training")
    print("=" * 60)
    
    # Load data
    df = load_dataset(csv_path)
    print(f"\nDataset ready: {len(df)} samples")
    
    X, y, feature_info = prepare_features(df)
    print(f"Features: {X.shape}, Labels: {y.shape}")
    
    # Split data
    X_train, X_val, y_train, y_val = train_test_split(
        X, y, test_size=0.15, random_state=42
    )
    
    # Scale numeric features
    scaler = StandardScaler()
    num_numeric = feature_info['num_numeric_features']
    X_train[:, :num_numeric] = scaler.fit_transform(X_train[:, :num_numeric])
    X_val[:, :num_numeric] = scaler.transform(X_val[:, :num_numeric])
    
    print(f"\nTrain: {len(X_train)}, Validation: {len(X_val)}")
    
    # Sample weights
    sample_weights = compute_sample_weights(y_train)
    
    # Build and train model
    model = build_enhanced_model(X_train.shape[1], len(DEFICIENCY_TYPES))
    print("\nModel architecture:")
    model.summary()
    
    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor='val_auc', patience=15, restore_best_weights=True, mode='max', verbose=1
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor='val_loss', factor=0.5, patience=7, min_lr=1e-6, verbose=1
        ),
    ]
    
    print("\nStarting training...")
    history = model.fit(
        X_train, y_train,
        validation_data=(X_val, y_val),
        epochs=epochs,
        batch_size=128,
        sample_weight=sample_weights,
        callbacks=callbacks,
        verbose=1
    )
    
    # Evaluate
    print("\n" + "=" * 60)
    print("Evaluation Results")
    print("=" * 60)
    
    results = model.evaluate(X_val, y_val, verbose=0)
    for name, value in zip(model.metrics_names, results):
        print(f"  {name}: {value:.4f}")
    
    # Save model and artifacts
    model.save(os.path.join(MODEL_DIR, "model.keras"))
    joblib.dump(scaler, os.path.join(MODEL_DIR, "scaler.joblib"))
    joblib.dump(feature_info, os.path.join(MODEL_DIR, "feature_info.joblib"))
    
    print(f"\n✓ Model saved to {MODEL_DIR}")
    print("Training completed successfully!")
    
    return model, scaler, history

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description='Train nutrient deficiency model')
    parser.add_argument("--csv", help="Path to dataset CSV", default=None)
    parser.add_argument("--epochs", type=int, help="Training epochs", default=100)
    args = parser.parse_args()
    
    main(args.csv, args.epochs)
