from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel

from .. import auth as auth_module

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    token: str
    role: str = "admin"


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    token = auth_module.issue_token(payload.username, payload.password)
    if not token:
        raise HTTPException(status_code=401, detail="Invalid admin username or password")
    return {"token": token, "role": "admin"}


@router.post("/logout")
def logout(authorization: str = Header(None)):
    if authorization and authorization.startswith("Bearer "):
        auth_module.revoke_token(authorization.split(" ", 1)[1])
    return {"status": "logged out"}


def require_admin(authorization: str = Header(None)):
    """FastAPI dependency - raise 401 unless a valid admin bearer token is present."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Admin login required")
    token = authorization.split(" ", 1)[1]
    if not auth_module.is_valid_token(token):
        raise HTTPException(status_code=401, detail="Invalid or expired admin session")
