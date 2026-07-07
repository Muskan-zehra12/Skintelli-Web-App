import os
import sys
from ultralytics import YOLO

# Agar ye file models/final_model ke andar hai, to project root ko path mein add karega
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.abspath(os.path.join(CURRENT_DIR, "..", ".."))

if PROJECT_DIR not in sys.path:
    sys.path.insert(0, PROJECT_DIR)

from gradcam import generate_gradcam


MODEL_PATH = os.path.join(CURRENT_DIR, "best.pt")
model = YOLO(MODEL_PATH)


def predict_disease(image_path, with_heatmap=False):
    result = model(image_path, verbose=False)[0]

    names = result.names
    probs = result.probs

    top1_id = probs.top1
    predicted_class = names[top1_id]
    confidence = probs.top1conf.item()

    top5 = []
    for class_id, conf in zip(probs.top5, probs.top5conf):
        top5.append({
            "class": names[class_id],
            "confidence": float(conf)
        })

    response = {
        "predicted_class": predicted_class,
        "confidence": float(confidence),
        "top5": top5
    }

    if with_heatmap:
        heatmap_path = generate_gradcam(model, image_path)
        response["heatmap_path"] = heatmap_path

    return response