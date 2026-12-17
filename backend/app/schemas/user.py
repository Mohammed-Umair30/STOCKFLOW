
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# Signup Request

class UserCreate(BaseModel):

    full_name: str = Field(
        min_length=3,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )


# User Response

class UserResponse(BaseModel):

    id: int
    full_name: str
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# Login Request

class UserLogin(BaseModel):

    email: EmailStr

    password: str = Field(
        min_length=1,
        max_length=128
    )


# Token Response

class TokenResponse(BaseModel):

    access_token: str
    token_type: str = "bearer"
    user: UserResponse
