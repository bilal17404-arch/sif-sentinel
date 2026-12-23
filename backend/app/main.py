import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from .database import engine, Base, SessionLocal
from .services.seeder import seed_database_if_empty
from .api import reports, matches, chains, actions, dashboard, analytics, export, settings

# Initialize database schema and synthetic baseline data on startup
Base.metadata.create_all(bind=engine)
_init_db = SessionLocal()
try:
    seed_database_if_empty(_init_db)
finally:
    _init_db.close()

app = FastAPI(
    title="SIF Sentinel — AI-Assisted Industrial Safety Intelligence API",
    description=(
        "Software-only industrial safety reporting and intelligence prototype. "
        "Transforms unstructured safety observations into searchable records, "
        "identifies candidate matches via TF-IDF cosine similarity, highlights repeated hazards, "
        "and tracks corrective actions. Decision-support prototype, not an autonomous safety authority."
    ),
    version="1.0.0"
)

# CORS configuration for frontend origins (comma-separated CORS_ORIGINS env var supported for production)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
extra_origins = os.environ.get("CORS_ORIGINS", "")
if extra_origins:
    origins.extend([o.strip().rstrip("/") for o in extra_origins.split(",") if o.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers under /api
app.include_router(dashboard.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(matches.router, prefix="/api")
app.include_router(chains.router, prefix="/api")
app.include_router(actions.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(export.router, prefix="/api")
app.include_router(settings.router, prefix="/api")


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "SIF Sentinel Industrial Safety Intelligence Backend",
        "version": "1.0.0",
        "database": "SQLite (persistent)",
        "nlp_engine": "TF-IDF + Cosine Similarity (Scikit-Learn)"
    }


@app.get("/api/info", tags=["Academic Project"])
def get_project_academic_info():
    return {
        "project_title": "SIF Sentinel — AI-Assisted Industrial Safety Intelligence",
        "degree": "B.Tech Computer Science and Engineering",
        "year": "Second Year",
        "institution": "Inderprastha Engineering College, Ghaziabad",
        "project_guide": "Ms. Jaya Mishra",
        "team_members": [
            {"name": "Aditya Gupta", "roll_number": "2500300100022"},
            {"name": "Abu Bilal", "roll_number": "2500300100014"},
            {"name": "Abhinay Chaudhary", "roll_number": "2500300100010"}
        ],
        "disclaimer": "This system is an academic decision-support prototype. Similarity scores are not accident probabilities. Physical sensors and hardware are not part of current scope."
    }


# Mount built React frontend if available
FRONTEND_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(FRONTEND_DIST):
    assets_dir = os.path.join(FRONTEND_DIST, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        file_path = os.path.join(FRONTEND_DIST, full_path)
        if full_path and os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIST, "index.html"))
