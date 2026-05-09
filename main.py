import os
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Dict
import uvicorn

from api.models import DiabeticModelManager

app = FastAPI(
    title="Deep Diabetic Eye Disease Identification API",
    description="Modern API for AI-powered diabetic eye disease detection",
    version="2.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Model Manager
model_manager = DiabeticModelManager()

@app.on_event("startup")
async def startup_event():
    model_manager.load_all_models()

@app.get("/")
async def root():
    return {
        "status": "online",
        "message": "Welcome to the Deep Diabetic Eye Disease Identification API",
        "version": "2.0.0"
    }

@app.post("/predict")
async def predict(
    file: UploadFile = File(...), 
    model_type: str = "EfficientNet",
    include_heatmap: bool = False
):
    if model_type not in ["EfficientNet", "VGG16", "ResNet152V2"]:
        raise HTTPException(status_code=400, detail="Invalid model type selected")
    
    try:
        contents = await file.read()
        results = model_manager.predict(contents, model_type)
        
        if include_heatmap:
            heatmap_b64 = model_manager.generate_gradcam(contents, model_type)
            results["heatmap"] = heatmap_b64
            
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/stats")
async def get_stats():
    # In a real app, this would come from a database
    # These are placeholder stats reflecting the legacy project's context
    return {
        "total_images": 4500,
        "classes": ["Cataract", "DME", "DR", "Glaucoma"],
        "models": [
            {"name": "EfficientNet", "accuracy": 92.5},
            {"name": "VGG16", "accuracy": 89.2},
            {"name": "ResNet152V2", "accuracy": 94.8}
        ]
    }

import json
from fastapi.responses import StreamingResponse
from api.reports import generate_medical_report

@app.post("/generate-report")
async def create_report(
    file: UploadFile = File(...), 
    prediction_json: str = File(...)
):
    try:
        image_bytes = await file.read()
        prediction_data = json.loads(prediction_json)
        
        pdf_buffer = generate_medical_report(prediction_data, image_bytes)
        
        return StreamingResponse(
            pdf_buffer, 
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=diabetic_retinopathy_report.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
