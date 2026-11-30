import os
import pickle
from functools import lru_cache
from pathlib import Path

import requests
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / '.env')

app = FastAPI(title='Movie Recommendation API', version='1.0.0')
origins = [origin.strip() for origin in os.getenv('CORS_ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173').split(',') if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=['GET', 'POST'], allow_headers=['*'])

class RecommendationRequest(BaseModel):
    movie: str = Field(min_length=1, max_length=255)
    limit: int = Field(default=10, ge=1, le=20)

@lru_cache(maxsize=1)
def load_data():
    with open(ROOT / 'models/movies.pkl', 'rb') as file:
        movies = pickle.load(file)
    with open(ROOT / 'models/similarity.pkl', 'rb') as file:
        similarity = pickle.load(file)
    return movies, similarity

@lru_cache(maxsize=512)
def poster(movie_id: int) -> str:
    api_key = os.getenv('TMDB_API_KEY', '')
    fallback = 'https://via.placeholder.com/500x750?text=No+Poster'
    if not api_key:
        return fallback
    try:
        response = requests.get('https://api.themoviedb.org/3/movie/%s' % movie_id, params={'api_key': api_key, 'language': 'en-US'}, timeout=8)
        response.raise_for_status()
        poster_path = response.json().get('poster_path')
        return 'https://image.tmdb.org/t/p/w500' + poster_path if poster_path else fallback
    except requests.RequestException:
        return fallback

@app.get('/api/health/')
def health():
    return {'status': 'ok'}

@app.get('/api/movies/')
def movies():
    movie_data, _ = load_data()
    return [{'title': title} for title in movie_data['title'].tolist()]

@app.post('/api/recommendations/')
def recommendations(payload: RecommendationRequest):
    movie_data, similarity = load_data()
    matches = movie_data.index[movie_data['title'] == payload.movie].tolist()
    if not matches:
        raise HTTPException(status_code=404, detail='Movie not found.')
    distances = similarity[matches[0]]
    ranked = sorted(enumerate(distances), key=lambda item: item[1], reverse=True)[1:payload.limit + 1]
    results = [{'movie_id': int(movie_data.iloc[index].movie_id), 'title': movie_data.iloc[index].title, 'poster': poster(int(movie_data.iloc[index].movie_id))} for index, _ in ranked]
    return {'movie': payload.movie, 'recommendations': results}
