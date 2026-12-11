import time
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import OperationalError

from app import models
from app.database import Base, engine
from app.routes import analytics, expenses, users

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"


def create_tables(retries: int = 5, wait: int = 3):
    for attempt in range(1, retries + 1):
        try:
            Base.metadata.create_all(bind=engine)
            return
        except OperationalError:
            if attempt == retries:
                raise
            print(f"Database not reachable (try {attempt}/{retries}), retrying in {wait}s...")
            time.sleep(wait)


create_tables()

app = FastAPI(title="Expense Tracker")
app.include_router(users.router)
app.include_router(expenses.router)
app.include_router(analytics.router)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/", include_in_schema=False)
def login_page():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/dashboard", include_in_schema=False)
def dashboard_page():
    return FileResponse(STATIC_DIR / "dashboard.html")

@app.get("/sw.js", include_in_schema=False)
def service_worker():
    return FileResponse(STATIC_DIR / "sw.js", media_type="application/javascript")

@app.get("/.well-known/assetlinks.json", include_in_schema=False)
def asset_links():
    return FileResponse(STATIC_DIR / "assetlinks.json", media_type="application/json")


