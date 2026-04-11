from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
import pandas as pd
import io
import json
import os 
from dotenv import load_dotenv

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)
load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

@app.get("/")
def root():
    return {"status": "ReviewPulse is running"}

@app.post("/upload")
async def upload_reviews(file: UploadFile = File(...)):
    try:
        content = await file.read()
        df = pd.read_csv(io.BytesIO(content))
        df.columns = [c.lower().strip().replace(" ", "_") for c in df.columns]
        df = df[df["review_text"].notna()]
        df = df[df["review_text"].str.strip() != ""]
        before = len(df)
        df = df.drop_duplicates(subset=["review_text"])
        duplicates_removed = before - len(df)
        df = df.reset_index(drop=True)
        return {
            "message": "File uploaded successfully",
            "total": len(df),
            "duplicates_removed": duplicates_removed,
            "reviews": df.to_dict(orient="records")
        }
    except Exception as e:
        return {"error": str(e)}

@app.post("/analyse")
async def analyse_reviews(file: UploadFile = File(...)):
    try:
        content = await file.read()
        df = pd.read_csv(io.BytesIO(content))
        df.columns = [c.lower().strip().replace(" ", "_") for c in df.columns]
        df = df[df["review_text"].notna()]
        df = df.drop_duplicates(subset=["review_text"]).reset_index(drop=True)

        results = []
        for _, row in df.iterrows():
            prompt = f"""Analyse this customer review and return ONLY a JSON object like this:
{{
  "overall": "positive" or "negative" or "neutral" or "sarcastic",
  "features": {{
    "packaging": "positive" or "negative" or "neutral" or "na",
    "quality": "positive" or "negative" or "neutral" or "na",
    "delivery": "positive" or "negative" or "neutral" or "na",
    "value": "positive" or "negative" or "neutral" or "na",
    "support": "positive" or "negative" or "neutral" or "na"
  }},
  "confidence": 0.0 to 1.0
}}

Review: "{row['review_text']}"

Return ONLY the JSON. No explanation."""

            response = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=200
            )

            try:
                sentiment = json.loads(response.choices[0].message.content)
            except:
                sentiment = {"overall": "neutral", "features": {}, "confidence": 0.5}

            results.append({
                "review_text": row["review_text"],
                "product": row.get("product", "Unknown"),
                "date": row.get("date", ""),
                "rating": row.get("rating", 0),
                "sentiment": sentiment
            })

        # Trend detection — packaging complaints
        total = len(results)
        packaging_complaints = sum(
            1 for r in results
            if r["sentiment"].get("features", {}).get("packaging") == "negative"
        )
        packaging_pct = round((packaging_complaints / total) * 100, 1) if total > 0 else 0

        return {
            "total": total,
            "results": results,
            "trends": {
                "packaging_complaint_pct": packaging_pct,
                "packaging_complaints": packaging_complaints,
                "alert": packaging_pct > 20
            }
        }

    except Exception as e:
        return {"error": str(e)}