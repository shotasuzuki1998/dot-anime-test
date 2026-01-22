"""
Pixel RPG - FastAPI Backend
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.game import router as game_router

app = FastAPI(
    title="Pixel RPG API",
    description="ドット絵RPGのバックエンドAPI",
    version="1.0.0",
)

# CORS設定（フロントエンドからのアクセス許可）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ルーター登録
app.include_router(game_router, prefix="/api/game", tags=["Game"])


@app.get("/")
async def root():
    return {"message": "Pixel RPG API", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "ok"}
