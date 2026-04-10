from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import connect_to_mongo, close_mongo_connection
from app.routes.auth import router as auth_router
from app.routes.process import router as process_router
from app.routes.history import router as history_router
from app.routes.simulate import router as simulate_router
from app.core.config import settings

def create_app() -> FastAPI:
    app = FastAPI(title=settings.PROJECT_NAME)

    # ── CORS (allow React dev server) ────────────────────────
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",  # Vite dev server
            "http://localhost:3000",  # fallback
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.on_event("startup")
    async def startup_db_client():
        await connect_to_mongo()

    @app.on_event("shutdown")
    async def shutdown_db_client():
        await close_mongo_connection() 

    app.include_router(auth_router)
    app.include_router(process_router)
    app.include_router(history_router)
    app.include_router(simulate_router)

    return app

app = create_app()

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Backend API!"}
