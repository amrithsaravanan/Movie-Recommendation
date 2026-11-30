from fastapi.testclient import TestClient
from .main import app

client = TestClient(app)

def test_health():
    response = client.get('/api/health/')
    assert response.status_code == 200
    assert response.json() == {'status': 'ok'}

def test_movie_list():
    response = client.get('/api/movies/')
    assert response.status_code == 200
    assert len(response.json()) > 4000

def test_missing_movie():
    response = client.post('/api/recommendations/', json={'movie': 'Definitely Not A Movie'})
    assert response.status_code == 404
