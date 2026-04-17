from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

from models import Product
from edge_inference import edge_engine, HeatmapData
from gemini_search import search_products_by_vibe

app = FastAPI(title="AuraRetail AI Backend", version="1.0.0")

# Permit local requests from Vite React app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ContextResponse(BaseModel):
    location: str
    temperature_celsius: int
    current_event: str
    weather_condition: str

class VibeQuery(BaseModel):
    prompt: str

class NPUToggle(BaseModel):
    enabled: bool

@app.get("/api/v1/context", response_model=ContextResponse)
def get_context():
    """Returns dynamic local context for storefront personalization."""
    return ContextResponse(
        location="Chennai",
        temperature_celsius=34,
        current_event="Diwali Approaching",
        weather_condition="Humid"
    )

@app.get("/api/v1/storefront", response_model=List[Product])
def get_storefront_recommendations():
    """Default contextual recommendations (based on Chennai Humid & Diwali)."""
    return search_products_by_vibe("breathable cotton diwali")

@app.get("/api/v1/heatmap", response_model=List[HeatmapData])
async def get_heatmap():
    """Evaluates dwell times using edge simulated inference."""
    return await edge_engine.simulate_heatmap_inference()

@app.post("/api/v1/search/vibe", response_model=List[Product])
def search_vibe(query: VibeQuery):
    """Resolves natural language vibes to matched products."""
    results = search_products_by_vibe(query.prompt)
    return results

@app.post("/api/v1/settings/npu")
def toggle_npu(settings: NPUToggle):
    """Enables or disables NPU-accelerated insights directly impacting /api/v1/heatmap."""
    return edge_engine.toggle_npu(settings.enabled)
