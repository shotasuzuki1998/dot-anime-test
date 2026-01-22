"""
ゲームデータAPI
"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import random

router = APIRouter()


# ============================================
# データ定義
# ============================================

# 世界地図 (20x15タイル)
# 0:草原 1:海 2:森 3:山 4:砂漠 5:雪
WORLD_MAP = [
    [3,3,3,2,2,0,0,0,0,1,1,1,0,0,0,2,3,3,3,3],
    [3,3,2,2,0,0,0,0,0,1,1,0,0,0,0,0,2,2,3,3],
    [3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,3],
    [2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2],
    [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
    [4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2],
    [4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,5],
    [4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,2,2,5,5],
    [1,4,4,4,4,0,0,0,0,0,0,0,0,0,0,2,2,5,5,5],
    [1,1,4,4,4,0,0,0,0,0,0,0,0,0,2,2,5,5,5,5],
    [1,1,1,4,0,0,0,0,0,0,0,0,0,2,2,5,5,5,5,5],
    [1,1,1,1,0,0,0,0,0,0,0,0,2,2,5,5,5,5,5,5],
    [1,1,1,1,1,0,0,0,0,0,0,2,2,5,5,5,5,5,5,5],
]

# タイル情報
TILE_TYPES = {
    0: {"name": "grass", "nameJa": "草原", "color": 0x70C6A9, "walkable": True, "encounterRate": 0.1},
    1: {"name": "water", "nameJa": "海", "color": 0x7696DE, "walkable": False, "encounterRate": 0.0},
    2: {"name": "forest", "nameJa": "森", "color": 0x19959C, "walkable": True, "encounterRate": 0.2},
    3: {"name": "mountain", "nameJa": "山", "color": 0x395C98, "walkable": False, "encounterRate": 0.0},
    4: {"name": "desert", "nameJa": "砂漠", "color": 0xD38441, "walkable": True, "encounterRate": 0.15},
    5: {"name": "snow", "nameJa": "雪原", "color": 0xEEEEEE, "walkable": True, "encounterRate": 0.1},
}

# モンスターデータ
MONSTERS = {
    "slime": {
        "id": "slime",
        "name": "スライム",
        "hp": 10,
        "attack": 2,
        "defense": 1,
        "exp": 5,
        "gold": 3,
        "color": 0x7696DE,
        "terrains": ["grass", "water"],
    },
    "goblin": {
        "id": "goblin",
        "name": "ゴブリン",
        "hp": 25,
        "attack": 5,
        "defense": 3,
        "exp": 15,
        "gold": 10,
        "color": 0x70C6A9,
        "terrains": ["grass", "forest"],
    },
    "dragon": {
        "id": "dragon",
        "name": "ドラゴン",
        "hp": 100,
        "attack": 20,
        "defense": 15,
        "exp": 500,
        "gold": 200,
        "color": 0xD4186C,
        "terrains": ["mountain"],
    },
    "skeleton": {
        "id": "skeleton",
        "name": "スケルトン",
        "hp": 30,
        "attack": 8,
        "defense": 2,
        "exp": 25,
        "gold": 15,
        "color": 0xEEEEEE,
        "terrains": ["desert", "mountain"],
    },
    "ghost": {
        "id": "ghost",
        "name": "ゴースト",
        "hp": 20,
        "attack": 6,
        "defense": 0,
        "exp": 20,
        "gold": 8,
        "color": 0xA9C1FF,
        "terrains": ["snow", "forest"],
    },
}

# 地形別出現モンスター
TERRAIN_MONSTERS = {
    "grass": ["slime", "goblin"],
    "forest": ["goblin", "ghost"],
    "mountain": ["dragon", "skeleton"],
    "desert": ["skeleton"],
    "snow": ["ghost", "slime"],
    "water": ["slime"],
}


# ============================================
# API エンドポイント
# ============================================

@router.get("/map")
async def get_map():
    """世界地図データを取得"""
    return {
        "width": len(WORLD_MAP[0]),
        "height": len(WORLD_MAP),
        "tileSize": 8,
        "tiles": WORLD_MAP,
        "tileTypes": TILE_TYPES,
    }


@router.get("/tile")
async def get_tile(x: int, y: int):
    """指定座標のタイル情報を取得"""
    if not (0 <= y < len(WORLD_MAP) and 0 <= x < len(WORLD_MAP[0])):
        return {"error": "out of bounds"}
    
    tile_id = WORLD_MAP[y][x]
    tile_info = TILE_TYPES.get(tile_id, {})
    
    return {
        "x": x,
        "y": y,
        "tileId": tile_id,
        **tile_info,
    }


@router.get("/monsters")
async def get_monsters():
    """全モンスター一覧を取得"""
    return {
        "monsters": list(MONSTERS.values()),
        "count": len(MONSTERS),
    }


@router.get("/monsters/{monster_id}")
async def get_monster(monster_id: str):
    """特定モンスターの詳細を取得"""
    if monster_id not in MONSTERS:
        return {"error": "monster not found"}
    return MONSTERS[monster_id]


class EncounterRequest(BaseModel):
    terrain: str
    playerLevel: int = 1


@router.post("/encounter")
async def encounter(req: EncounterRequest):
    """ランダムエンカウント"""
    monster_ids = TERRAIN_MONSTERS.get(req.terrain, ["slime"])
    
    if not monster_ids:
        return {"encountered": False, "message": "この地形にはモンスターがいません"}
    
    # エンカウント判定
    encounter_rate = TILE_TYPES.get(
        next((k for k, v in TILE_TYPES.items() if v["name"] == req.terrain), 0),
        {}
    ).get("encounterRate", 0.1)
    
    if random.random() > encounter_rate:
        return {"encountered": False, "message": "モンスターは現れなかった"}
    
    # モンスター選択
    monster_id = random.choice(monster_ids)
    monster = MONSTERS[monster_id].copy()
    
    return {
        "encountered": True,
        "monster": monster,
        "message": f"{monster['name']}が現れた！",
    }


@router.get("/initial-state")
async def get_initial_state():
    """ゲーム初期状態を取得（フロントエンド初期化用）"""
    return {
        "map": {
            "width": len(WORLD_MAP[0]),
            "height": len(WORLD_MAP),
            "tileSize": 8,
            "tiles": WORLD_MAP,
            "tileTypes": TILE_TYPES,
        },
        "monsters": [
            {"x": 5, "y": 3, "type": "slime"},
            {"x": 15, "y": 10, "type": "goblin"},
            {"x": 3, "y": 11, "type": "dragon"},
            {"x": 12, "y": 5, "type": "skeleton"},
            {"x": 17, "y": 12, "type": "ghost"},
        ],
        "player": {
            "x": 10,
            "y": 7,
            "hp": 100,
            "maxHp": 100,
            "level": 1,
        },
        "monsterData": MONSTERS,
    }
