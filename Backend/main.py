from fastapi import FastAPI, HTTPException, Depends, Form, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from passlib.context import CryptContext
from pydantic import BaseModel
from typing import List
import jwt
import time
import re
from textblob import TextBlob
from statistics import mean
import httpx
import random

import pandas as pd  

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

fake_users_db = {}
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "YOUR_SECRET_KEY_HERE"
ALGORITHM = "HS256"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class User(BaseModel):
    email: str
    hashed_password: str
    interests: List[str] = []

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta=3600):
    to_encode = data.copy()
    to_encode.update({"exp": time.time() + expires_delta})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_access_token(token: str):
    try:
        decoded = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if decoded.get("exp", 0) < time.time():
            return None
        return decoded
    except:
        return None

@app.post("/register")
async def register(email: str = Form(...), password: str = Form(...)):
    if email in fake_users_db:
        raise HTTPException(status_code=400, detail="User already exists")
    hashed_pw = get_password_hash(password)
    fake_users_db[email] = User(email=email, hashed_password=hashed_pw, interests=[])
    return {"msg": "User created"}

@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = fake_users_db.get(form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    access_token = create_access_token({"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

async def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    email = payload.get("sub")
    user = fake_users_db.get(email)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

aspect_keywords = {
    "cleanliness": ["clean", "dirty", "hygiene", "spotless", "filthy", "neat"],
    "accessibility": ["easy to reach", "hard to find", "accessible", "elevator", "steps", "ramp"]
}

sample_reviews = [
    "The place was clean and well maintained, easy to reach by public transport.",
    "Beautiful attraction but sometimes crowded and a bit noisy.",
    "Lovely spot with informative guides and great accessibility.",
    "Could improve cleanliness but the view is fantastic.",
    "Well organized, though parking is limited.",
    "Friendly staff and lots of facilities for visitors.",
    "A must-visit place with rich cultural significance."
]

def extract_aspect_sentiments(reviews: list, aspect: str) -> float:
    aspect_related_sentences = []
    keywords = aspect_keywords.get(aspect, [])
    for review in reviews:
        sentences = re.split(r'[.!?]', review)
        for sentence in sentences:
            if any(keyword.lower() in sentence.lower() for keyword in keywords):
                aspect_related_sentences.append(sentence)
    if not aspect_related_sentences:
        return 2.5
    scores = [(TextBlob(s).sentiment.polarity + 1) * 2.5 for s in aspect_related_sentences]
    return round(mean(scores), 1)

def compute_place_scores(reviews: list):
    if not reviews:
        return {
            "cleanliness_score": 0.0,
            "accessibility_score": 0.0,
            "overall_score": 0.0
        }
    return {
        "cleanliness_score": extract_aspect_sentiments(reviews, "cleanliness"),
        "accessibility_score": extract_aspect_sentiments(reviews, "accessibility"),
        "overall_score": round(mean([(TextBlob(r).sentiment.polarity + 1) * 2.5 for r in reviews]), 1)
    }

def map_osm_tag_to_interest(tourism_tag: str) -> str:
    tag = tourism_tag.lower()
    if tag in ["museum", "artwork", "gallery", "theatre", "attraction"]:
        return "Culture"
    elif tag in ["castle", "monument", "historic", "ruins"]:
        return "History"
    elif tag in ["theme_park", "amusement_park", "zoo"]:
        return "Entertainment"
    elif tag in ["park", "garden", "nature_reserve"]:
        return "Nature"
    elif tag in ["hotel", "guest_house", "hostel", "motel", "restaurant", "cafe"]:
        return "Food"
    else:
        return "Architecture"

async def fetch_places_from_osm():
    overpass_query = """
[out:json][timeout:60];
(
  node["tourism"](34.55,135.25,34.85,135.75);
  way["tourism"](34.55,135.25,34.85,135.75);
  relation["tourism"](34.55,135.25,34.85,135.75);
  node["amenity"~"^(restaurant|cafe|museum|theatre|bar|pub|fast_food)$"](34.55,135.25,34.85,135.75);
  way["amenity"~"^(restaurant|cafe|museum|theatre|bar|pub|fast_food)$"](34.55,135.25,34.85,135.75);
  node["historic"](34.55,135.25,34.85,135.75);
  way["historic"](34.55,135.25,34.85,135.75);
  node["leisure"](34.55,135.25,34.85,135.75);
  way["leisure"](34.55,135.25,34.85,135.75);
);
out center tags;
"""
    url = "https://overpass-api.de/api/interpreter"
    
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(url, data=overpass_query)
            response.raise_for_status()
            data = response.json()
    except Exception as e:
        print(f"Error fetching OSM data: {e}")
        return []

    places = []
    for element in data.get("elements", []):
        tags = element.get("tags", {})
        name = tags.get("name:en") or tags.get("name")
        tourism_tag = tags.get("tourism") or tags.get("amenity", "attraction")

        if not name:
            continue

        if element["type"] == "node":
            lat = element.get("lat")
            lon = element.get("lon")
        else:
            center = element.get("center", {})
            lat = center.get("lat")
            lon = center.get("lon")

        if lat is None or lon is None:
            continue

        interest_tag = map_osm_tag_to_interest(tourism_tag)
        image = tags.get("image") or tags.get("wikimedia_commons")
        if image and not image.startswith("http"):
            image_filename = image.replace("File:", "").replace("file:", "")
            image = f"https://commons.wikimedia.org/wiki/Special:FilePath/{image_filename}"

        place = {
            "name": name,
            "description": tags.get("description", f"A {tourism_tag} in Osaka"),
            "latitude": lat,
            "longitude": lon,
            "image": image or "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/480px-No_image_available.svg.png",
            "tags": [interest_tag],
        }
        places.append(place)

    print(f"Fetched {len(places)} places from OSM")
    return places

def load_csv_places():
    try:
        df = pd.read_csv("places_data.csv")

        # Rename to match backend keys
        df.rename(columns={
            "Name": "name",
            "Description": "description",
            "Tags": "tags",
            "Latitude": "latitude",
            "Longitude": "longitude",
            "Image": "image",
            "Rating": "Rating"
        }, inplace=True)

        places = []

        for index, row in df.iterrows():
            try:
                reviews = []
                for col in ["Review 1", "Review 2", "Review 3"]:
                    review = row.get(col)
                    if isinstance(review, str) and review.strip():
                        reviews.append(review.strip())

                scores = compute_place_scores(reviews)

                place = {
                    "id": index + 1,
                    "name": row.get("name", "Unknown"),
                    "description": row.get("description", "No description available"),
                    "latitude": float(row["latitude"]),
                    "longitude": float(row["longitude"]),
                    "tags": [tag.strip() for tag in str(row.get("tags", "")).split(",")],
                    "image": row.get("image", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/480px-No_image_available.svg.png"),
                    "review_count": int(row.get("Number of Reviews", len(reviews))),
                    **scores,
                    "rating": float(row.get("Rating", 0)),  # <-- Add this line
                    **scores
                }

                places.append(place)
            except Exception as e:
                print(f"⚠️ Skipping row {index} due to error: {e}")

        print(f"✅ Loaded {len(places)} places from CSV.")
        return places

    except Exception as e:
        print(f"❌ Error reading places_data.csv: {e}")
        return []

@app.post("/set_interests")
async def set_interests(interests: List[str] = Body(...), user: User = Depends(get_current_user)):
    print("✅ Received interests:", interests)
    user.interests = interests
    return {"msg": "Interests updated"}

@app.get("/places")
async def get_places(user: User = Depends(get_current_user)):
    osm_places = await fetch_places_from_osm()
    csv_places = load_csv_places()
    all_places = osm_places + csv_places

    if not all_places or not user.interests:
        return []

    user_interests_lower = [interest.lower() for interest in user.interests]
    filtered = []

    for place in all_places:
        place_tags = place.get("tags", [])
        if not place_tags:
            continue

        if any(tag.lower() in user_interests_lower for tag in place_tags):
            # For OSM places (without review_count), simulate data
            if "review_count" not in place:
                place_name = place.get("name", "")
                place_hash = abs(hash(place_name))

                num_reviews = 2 + (place_hash % 3)
                reviews = [sample_reviews[(place_hash + i) % len(sample_reviews)] for i in range(num_reviews)]
                scores = compute_place_scores(reviews)
                place.update(scores)

                random.seed(f"{place_name}_rating")
                rating = round(random.uniform(1.0, 5.0), 1)
                place["rating"] = rating

                if (place_hash % 50) == 0:
                    review_count = 800 + (place_hash % (133000 - 800))
                else:
                    review_count = 3 + (place_hash % (800 - 10))
                place["review_count"] = review_count

            place["id"] = len(filtered) + 1
            filtered.append(place)

    print(f"🔍 Total returned places: {len(filtered)}")
    return filtered


@app.get("/")
def read_root():
    return {"message": "Hello World"}
