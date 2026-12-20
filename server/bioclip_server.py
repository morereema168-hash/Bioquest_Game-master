from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io
import json
import torch
import open_clip

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load BioCLIP once when the server starts
device = "cuda" if torch.cuda.is_available() else "cpu"
model, _, preprocess = open_clip.create_model_and_transforms("hf-hub:imageomics/bioclip")
tokenizer = open_clip.get_tokenizer("hf-hub:imageomics/bioclip")
model = model.to(device).eval()

DEFAULT_LABELS = [
    "tiger", "lion", "leopard", "cheetah", "dog", "cat", "cow", "buffalo",
    "goat", "horse", "monkey", "elephant", "deer", "fox", "bear", "rabbit",
    "squirrel", "lizard", "snake", "turtle", "frog", "peacock", "sparrow",
    "pigeon", "crow", "parrot", "eagle", "hawk", "owl", "kite", "myna",
    "kingfisher", "flamingo", "heron", "egret", "duck", "robin"
]

@app.get("/")
def health_check():
    return {"status": "ok", "model": "imageomics/bioclip", "device": device}

@app.post("/classify")
async def classify(
    file: UploadFile = File(...),
    labels: str = Form(default=json.dumps(DEFAULT_LABELS))
):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image_input = preprocess(image).unsqueeze(0).to(device)

    raw_labels = labels.strip()
    if raw_labels.startswith("["):
        candidate_labels = json.loads(raw_labels)
    else:
        candidate_labels = [item.strip() for item in raw_labels.split(",") if item.strip()]
    text_tokens = tokenizer(candidate_labels).to(device)

    with torch.no_grad():
        image_features = model.encode_image(image_input)
        text_features = model.encode_text(text_tokens)
        image_features /= image_features.norm(dim=-1, keepdim=True)
        text_features /= text_features.norm(dim=-1, keepdim=True)
        probs = (100.0 * image_features @ text_features.T).softmax(dim=-1)[0]

    results = [
        {"label": candidate_labels[i], "score": round(float(probs[i]), 4)}
        for i in range(len(candidate_labels))
    ]
    results.sort(key=lambda x: x["score"], reverse=True)
    return {"predictions": results[:5]}