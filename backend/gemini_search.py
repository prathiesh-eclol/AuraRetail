import os
import json
import sqlite3
import google.generativeai as genai
from typing import List
from models import Product, DB_NAME

# Initialize Gemini with environment key, dummy fallback
genai.configure(api_key=os.environ.get("GEMINI_API_KEY", "dummy_key"))
model = genai.GenerativeModel('gemini-1.5-flash')

def search_products_by_vibe(vibe_prompt: str) -> List[Product]:
    """
    Converts a vibe query like 'Something breathable for Chennai weather'
    into actionable tag searches against the SQLite DB catalog.
    """
    prompt = f"""
    You are an AI retail assistant. The user provides a shopping 'vibe'. 
    Extract 2-3 single-word tags or categories from this vibe that would match products.
    Return ONLY a JSON array of strings, nothing else.
    
    Vibe: "{vibe_prompt}"
    Tags:
    """
    
    try:
        # Fallback keyword logic for offline test / invalid Gemini keys
        if os.environ.get("GEMINI_API_KEY") in [None, "", "dummy_key"]:
             tags = [word.lower() for word in vibe_prompt.split() if len(word) > 4]
        else:
            response = model.generate_content(prompt)
            # Remove possible markdown ticks around the json response
            raw_text = response.text.strip()
            if raw_text.startswith("```json"):
                raw_text = raw_text[7:]
            if raw_text.endswith("```"):
                raw_text = raw_text[:-3]
            tags = json.loads(raw_text.strip())
            
    except Exception as e:
        print(f"Gemini processing error: {e}")
        tags = ["breathable"] # Fallback
        
    if not tags: return []

    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    conditions = []
    params = []
    for tag in tags:
        conditions.append("(tags LIKE ? OR description LIKE ? OR name LIKE ?)")
        params.extend([f"%{tag}%", f"%{tag}%", f"%{tag}%"])
        
    where_clause = " OR ".join(conditions) if conditions else "1=1"
    
    query = f"SELECT * FROM products WHERE {where_clause}"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    return [Product(**dict(row)) for row in rows]
