from pydantic_settings import BaseSettings
from typing import List, Union
import json

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./sumac_sonqo.db"
    SECRET_KEY: str = "supersecretkeyreplaceinproduction1234567890!"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    CORS_ORIGINS: Union[str, List[str]] = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174"
    ENVIRONMENT: str = "development"
    # "lax" para desarrollo y dominios del mismo sitio; "none" si frontend y
    # backend viven en dominios distintos (ej. vercel.app + onrender.com)
    COOKIE_SAMESITE: str = "lax"
    # Código secreto para poder registrarse con rol ADMIN desde /auth/register.
    # Solo los coordinadores actuales deben conocerlo y compartirlo de forma segura.
    ADMIN_REGISTRATION_CODE: str = "SUMAC-CORAZON-2026"

    @property
    def cors_origins_list(self) -> List[str]:
        if isinstance(self.CORS_ORIGINS, list):
            return self.CORS_ORIGINS
        if not self.CORS_ORIGINS:
            return []
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
