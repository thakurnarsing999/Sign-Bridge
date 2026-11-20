"""
Sign Bridge - Random Forest Model Training & Browser Export Pipeline
=====================================================================
Trains Random Forest classifiers for:
  1. ISL Alphabets (A-Z) - 26 Classes on 126-D normalized landmark vectors.
  2. ISL Digits (1-9)    - 9 Classes on 126-D normalized landmark vectors.

Exports models to lightweight JSON format for 100% client-side in-browser tree traversal.
"""

import os
import json
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR = os.path.join(BASE_DIR, "public", "model")
os.makedirs(OUTPUT_DIR, exist_ok=True)

def train_and_export(csv_filename, json_filename, model_name, n_estimators=60, max_depth=15):
    csv_path = os.path.join(BASE_DIR, csv_filename)
    output_json_path = os.path.join(OUTPUT_DIR, json_filename)
    
    print(f"\n{'='*60}")
    print(f"Training Random Forest: {model_name}")
    print(f"Dataset path: {csv_path}")
    
    df = pd.read_csv(csv_path)
    X = df.drop(columns=['label']).values.astype(np.float32)
    y_raw = df['label'].values
    
    unique_classes = sorted(list(set(str(c) for c in y_raw)))
    class_to_idx = {c: i for i, c in enumerate(unique_classes)}
    y = np.array([class_to_idx[str(c)] for c in y_raw], dtype=np.int32)
    
    print(f"Dataset shape: {X.shape}, Classes ({len(unique_classes)}): {unique_classes}")
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"Train samples: {X_train.shape[0]}, Test samples: {X_test.shape[0]}")
    
    rf = RandomForestClassifier(
        n_estimators=n_estimators,
        max_depth=max_depth,
        min_samples_split=4,
        min_samples_leaf=2,
        max_features='sqrt',
        criterion='gini',
        n_jobs=-1,
        random_state=42
    )
    
    rf.fit(X_train, y_train)
    
    y_pred = rf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"--> Validation Accuracy for {model_name}: {acc * 100:.2f}%\n")
    print(classification_report(y_test, y_pred, target_names=unique_classes, digits=3))
    
    # Export to Browser-Traversable JSON
    forest_dict = {
        "type": "random_forest",
        "model_name": model_name,
        "classes": unique_classes,
        "input_dim": int(X.shape[1]),
        "n_estimators": n_estimators,
        "test_accuracy": round(float(acc * 100), 2),
        "trees": []
    }
    
    for estimator in rf.estimators_:
        t = estimator.tree_
        n_nodes = t.node_count
        
        c_left = t.children_left.tolist()
        c_right = t.children_right.tolist()
        features = t.feature.tolist()
        thresholds = [round(float(v), 5) for v in t.threshold]
        
        leaf_probs = []
        for i in range(n_nodes):
            if c_left[i] == -1:  # Leaf node
                counts = t.value[i][0]
                total = counts.sum()
                if total > 0:
                    probs = [round(float(c / total), 4) for c in counts]
                else:
                    probs = [round(1.0 / len(unique_classes), 4)] * len(unique_classes)
                leaf_probs.append(probs)
            else:
                leaf_probs.append(None)
                
        tree_obj = {
            "left": c_left,
            "right": c_right,
            "feat": features,
            "th": thresholds,
            "leaf": leaf_probs
        }
        forest_dict["trees"].append(tree_obj)
        
    with open(output_json_path, "w", encoding="utf-8") as f:
        json.dump(forest_dict, f, separators=(',', ':'))
        
    file_size_kb = os.path.getsize(output_json_path) / 1024
    print(f"[SUCCESS] Exported JSON model to: {output_json_path} ({file_size_kb:.1f} KB)")

if __name__ == "__main__":
    train_and_export("isl_alphabets_A_to_Z.csv", "isl_alphabets_rf.json", "ISL Alphabets (A-Z)", n_estimators=60, max_depth=15)
    train_and_export("isl_digits_1_to_9.csv", "isl_digits_rf.json", "ISL Digits (1-9)", n_estimators=50, max_depth=14)
