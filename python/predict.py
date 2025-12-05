import json
import sys
import numpy as np
import xgboost as xgb
import os

input_data = json.loads(sys.stdin.read())

# Load model
model_path = os.path.join(os.path.dirname(__file__), "./model.json")
model = xgb.Booster()
model.load_model(model_path)

sex_map = {"M": 1, "F": 0}
cp_map = {"TA": 0, "ATA": 1, "NAP": 2, "ASY": 3}
exang_map = {"Y": 1, "N": 0}
restecg_map = {"Normal": 0, "ST": 1, "LVH": 2}
st_slope_map = {"Up": 0, "Flat": 1, "Down": 2}

features = [
    int(input_data["Age"]),
    sex_map[input_data["Sex"]],
    cp_map[input_data["ChestPainType"]],
    int(input_data["RestingBP"]),
    int(input_data["Cholesterol"]),
    int(input_data["FastingBS"]),
    restecg_map[input_data["RestingECG"]],
    int(input_data["MaxHR"]),
    exang_map[input_data["ExerciseAngina"]],
    float(input_data["Oldpeak"]),
    st_slope_map[input_data["ST_Slope"]]
]


dtest = xgb.DMatrix(np.array([features]))

pred = model.predict(dtest)
result = int(pred[0] > 0.5)
output = {"result": result, "probability": float(pred[0])}

print(json.dumps(output))