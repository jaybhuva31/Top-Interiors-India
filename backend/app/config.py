"""Application configuration loaded from environment variables."""

from functools import lru_cache
import os
from urllib.parse import parse_qs, quote_plus, urlencode, urlsplit, urlunsplit
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

LOCAL_HOSTS = {"127.0.0.1", "localhost", "::1", ""}


class Settings(BaseSettings):
    """Application settings sourced from .env or process environment."""

    APP_NAME: str = "IMI Vendor Dashboard API"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    DATABASE_URL: str | None = None
    MYSQL_URL: str | None = None

    DB_HOST: str = "127.0.0.1"
    DB_PORT: int = 3306
    DB_USER: str = "root"
    DB_PASSWORD: str = ""
    DB_NAME: str = "imi_vendor_dashboard"
    DB_SSL: bool = False
    DB_SSL_CA: str | None = None

    JWT_SECRET_KEY: str = "dev-secret-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    CORS_ORIGIN_REGEX: str | None = r"https://.*\.vercel\.app"
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 5

    @field_validator("DB_PORT", mode="before")
    @classmethod
    def _coerce_db_port(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            return 3306
        return value

    @field_validator("DB_SSL", mode="before")
    @classmethod
    def _coerce_db_ssl(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            return False
        return value

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def is_production(self) -> bool:
        """Detect Render or explicit production environment."""
        return (
            self.ENVIRONMENT.strip().lower() == "production"
            or os.getenv("RENDER", "").strip().lower() == "true"
            or bool(os.getenv("RENDER_SERVICE_ID", "").strip())
            or bool(os.getenv("RENDER_EXTERNAL_URL", "").strip())
        )

    @property
    def raw_database_url(self) -> str | None:
        """Return DATABASE_URL or MYSQL_URL if configured."""
        url = (self.DATABASE_URL or self.MYSQL_URL or "").strip()
        return url or None

    @property
    def effective_db_ssl(self) -> bool:
        """Enable TLS if DB_SSL=true or the database URL requests SSL."""
        if self.DB_SSL:
            return True
        raw_url = self.raw_database_url
        if raw_url:
            qs = parse_qs(urlsplit(raw_url).query)
            for key in ("ssl-mode", "sslmode", "ssl"):
                val = (qs.get(key, [""])[0] or "").strip().lower()
                if val in {"required", "verify_ca", "verify_identity", "true", "1"}:
                    return True
        return False

    def _validate_host_for_environment(self, host: str) -> None:
        """Prevent silent localhost fallback when running on Render or production."""
        normalized = (host or "").strip().lower()
        if self.is_production and normalized in LOCAL_HOSTS:
            raise RuntimeError(
                "Production database host is not configured (resolved to localhost/127.0.0.1). "
                "Set DATABASE_URL or DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME in Render Environment."
            )

    @property
    def sqlalchemy_database_uri(self) -> str:
        """Build a valid SQLAlchemy PyMySQL connection URI without leaking secrets."""
        raw_url = self.raw_database_url
        if raw_url:
            parts = urlsplit(raw_url)
            scheme = parts.scheme.lower()
            if scheme in {"mysql", "mysql2", "mariadb"}:
                scheme = "mysql+pymysql"
            elif not scheme.startswith("mysql+"):
                raise RuntimeError(
                    f"Unsupported DATABASE_URL scheme '{parts.scheme}'. Expected mysql:// or mysql+pymysql://."
                )

            host = parts.hostname or ""
            self._validate_host_for_environment(host)

            # Strip provider-specific SSL query params incompatible with PyMySQL kwargs
            qs = parse_qs(parts.query)
            for unsupported in ("ssl-mode", "sslmode", "ssl"):
                qs.pop(unsupported, None)
            qs.setdefault("charset", ["utf8mb4"])
            clean_query = urlencode({k: v[0] for k, v in qs.items()})
            return urlunsplit((scheme, parts.netloc, parts.path, clean_query, ""))

        self._validate_host_for_environment(self.DB_HOST)
        encoded_user = quote_plus(self.DB_USER)
        encoded_password = quote_plus(self.DB_PASSWORD)
        return (
            f"mysql+pymysql://{encoded_user}:{encoded_password}"
            f"@{self.DB_HOST.strip()}:{self.DB_PORT}/{self.DB_NAME.strip()}?charset=utf8mb4"
        )

    @property
    def database_target_summary(self) -> str:
        """Safe, secret-free host/port/db summary for startup logs."""
        raw_url = self.raw_database_url
        if raw_url:
            parts = urlsplit(raw_url)
            host = parts.hostname or "unknown"
            port = parts.port or 3306
            db_name = parts.path.lstrip("/") or "unknown"
        else:
            host = self.DB_HOST.strip()
            port = self.DB_PORT
            db_name = self.DB_NAME.strip()
        return f"{host}:{port}/{db_name} (ssl={self.effective_db_ssl}, env={'production' if self.is_production else 'development'})"

    @property
    def cors_origin_list(self) -> list[str]:
        """Return normalized CORS origins without trailing slashes."""
        return [
            item.strip().rstrip("/")
            for item in self.CORS_ORIGINS.split(",")
            if item.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
