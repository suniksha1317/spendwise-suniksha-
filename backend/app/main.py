from fastapi import FastAPI
from app.core.config import settings
from app.routers.expenses import router as expense_router
from app.routers.auth import router as auth_router
from app.routers.categories import router as category_router
from app.routers.budgets import router as budget_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def root():
    return {"message": "SpendWise API is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(expense_router)
app.include_router(auth_router)
app.include_router(category_router)
app.include_router(budget_router)
