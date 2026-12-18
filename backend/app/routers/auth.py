
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import (
    UserRegister,
    UserResponse,
    UserLogin,
    TokenResponse,
    RefreshTokenRequest
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    hash_refresh_token,
    get_refresh_token_expiry
)
from app.core.dependencies import get_current_user
from app.models.refresh_token import RefreshToken
from datetime import datetime, timezone
from fastapi import Response


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# User Registration
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    # Check whether email already exists
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    # Hash the password
    hashed_password = hash_password(user_data.password)

    # Create new user
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hashed_password
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    return new_user


# User Login
@router.post("/login", response_model=TokenResponse)
def login_user(
    user_data: UserLogin,
    db: Session = Depends(get_db)
):
    # Find user by email
    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    # Check email and password
    if not user or not verify_password(
        user_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Generate access token
    access_token = create_access_token(user.id)

    # Generate refresh token
    refresh_token = create_refresh_token()

    # Hash refresh token before storing
    refresh_token_hash = hash_refresh_token(refresh_token)

    # Store refresh token hash in database
    db_refresh_token = RefreshToken(
        user_id=user.id,
        token_hash=refresh_token_hash,
        expires_at=get_refresh_token_expiry(),
        revoked=False
    )

    db.add(db_refresh_token)
    db.commit()

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }
# Refresh Access and Refresh Tokens
@router.post("/refresh", response_model=TokenResponse)
def refresh_access_token(
    token_data: RefreshTokenRequest,
    db: Session = Depends(get_db)
):
    # Hash the received refresh token
    received_hash = hash_refresh_token(
        token_data.refresh_token
    )

    # Find the stored token and lock its row
    stored_token = db.query(RefreshToken).filter(
        RefreshToken.token_hash == received_hash
    ).with_for_update().first()

    if not stored_token:
        raise HTTPException(
            status_code=401,
            detail="Invalid refresh token"
        )

    if stored_token.revoked:
        raise HTTPException(
            status_code=401,
            detail="Refresh token has been revoked"
        )
    expiry = stored_token.expires_at

    if expiry.tzinfo is None:
       expiry = expiry.replace(tzinfo=timezone.utc)

    if expiry <= datetime.now(timezone.utc):
        raise HTTPException(
      status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Refresh token has expired"
    )

    # Find token owner
    user = db.query(User).filter(
        User.id == stored_token.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    # Revoke the old refresh token
    stored_token.revoked = True

    # Generate new tokens
    new_access_token = create_access_token(user.id)
    new_refresh_token = create_refresh_token()

    # Store only the new refresh token hash
    new_token_record = RefreshToken(
        user_id=user.id,
        token_hash=hash_refresh_token(new_refresh_token),
        expires_at=get_refresh_token_expiry(),
        revoked=False
    )

    db.add(new_token_record)
    db.commit()

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }


# Logout and Revoke Refresh Token
@router.post("/logout", status_code=204)
def logout_user(
    token_data: RefreshTokenRequest,
    db: Session = Depends(get_db)
):
    received_hash = hash_refresh_token(
        token_data.refresh_token
    )

    stored_token = db.query(RefreshToken).filter(
        RefreshToken.token_hash == received_hash
    ).with_for_update().first()

    if stored_token and not stored_token.revoked:
        stored_token.revoked = True
        db.commit()

    return Response(status_code=204)

# Get Current Authenticated User
@router.get("/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user
