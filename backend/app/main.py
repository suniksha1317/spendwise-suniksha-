from fastapi import FastAPI
from app.core.config import settings
from app.routers.expenses import router as expense_router

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG
)


@app.get("/")
def root():
    return {"message": "SpendWise API is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(expense_router)