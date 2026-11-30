# Movie Recommendation System

This project is a first-version movie recommendation application built with content-based filtering. It provides:

- A FastAPI backend for movie search and recommendations
- A React and Vite frontend for the primary user interface
- Optional TMDB integration for movie poster images

Recommendations are generated from the precomputed similarity data in `models/`. The application uses the TMDB 5000 Movies dataset stored in `data/`.

## Project Structure

```text
.
├── api/                    FastAPI application and API tests
├── data/                   TMDB 5000 Movies dataset files
├── frontend/               React/Vite frontend
├── models/                 Movie data and similarity artifacts
├── notebooks/              Development notebook
├── requirements.txt        Python dependencies
└── README.md
```

## Requirements

- Python 3.10 or later
- Node.js 18 or later
- An optional TMDB API key for poster images

## Installation

From the project root, create and activate a Python virtual environment:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

macOS or Linux:

```bash
source .venv/bin/activate
```

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

Install the frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

## Configuration

Create a `.env` file in the project root by copying `.env.example`:

```env
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
TMDB_API_KEY=your-tmdb-api-key
```

`TMDB_API_KEY` is optional. When it is not provided, the API returns a placeholder image for recommendations without affecting the recommendation logic.

The frontend can use a custom backend URL by creating `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Running the Application

Start the FastAPI backend from the project root:

```bash
uvicorn api.main:app --host 127.0.0.1 --port 8000
```

In a separate terminal, start the frontend:

```bash
cd frontend
npm run dev
```

Open the local URL shown by Vite, normally `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health/` | Returns the service health status |
| GET | `/api/movies/` | Returns the available movie titles |
| POST | `/api/recommendations/` | Returns recommendations for a selected movie |

Example request:

```json
{
  "movie": "Avatar",
  "limit": 10
}
```

The recommendation limit must be between 1 and 20. Interactive API documentation is available at `http://localhost:8000/docs` while the backend is running.

## Deployment at movie.amrith.engineer

Build the frontend with `VITE_API_BASE_URL=/api`, serve `frontend/dist` as the site root, and reverse-proxy `/api/` to the FastAPI process running `api.main:app` on its internal port. Set `CORS_ALLOWED_ORIGINS=https://movie.amrith.engineer` and provide `TMDB_API_KEY` through the backend hosting environment. Point the domain DNS record to the reverse proxy and enable HTTPS. Keeping the API under the same domain avoids browser cross-origin issues.

## Testing

Run the FastAPI tests from the project root:

```bash
pytest api
```

The root-level `test.py` is an optional connectivity check for Google and TMDB endpoints.

## Notes

- The backend loads `models/movies.pkl` and `models/similarity.pkl` at runtime.
- The frontend and backend must both be running for the React interface to work.
- For deployment, provide secrets through the hosting environment and configure `CORS_ALLOWED_ORIGINS` with the exact frontend origins.
