from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database.database import Base, engine
from app.routers import auth, users, encounters, activities, attendance, reflections, surveys, posts, admin

# Bind/create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Sumac Sonqo API",
    description="Backend API para la gestión colaborativa de la capilla Sumac Sonqo",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(encounters.router, prefix="/api")
app.include_router(activities.router, prefix="/api")
app.include_router(attendance.router, prefix="/api")
app.include_router(reflections.router, prefix="/api")
app.include_router(surveys.router, prefix="/api")
app.include_router(posts.router, prefix="/api")
app.include_router(admin.router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Bienvenido a la API de Sumac Sonqo ❤️", "docs": "/docs"}
