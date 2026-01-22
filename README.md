# 🎮 Pixel RPG - Phaser + FastAPI

Phaserでドット絵RPGをブラウザ表示、FastAPIでAPIを提供するプロジェクトです。

## 📁 ディレクトリ構造

```
pixel-rpg-phaser/
├── .devcontainer/
│   ├── devcontainer.json      # VSCode devcontainer設定
│   ├── docker-compose.yml     # Docker Compose
│   ├── Dockerfile
│   └── postCreateCommand.sh   # 初期セットアップ
│
├── backend/                   # FastAPI
│   ├── pyproject.toml
│   ├── poetry.lock
│   └── app/
│       ├── main.py            # エントリーポイント
│       └── api/
│           └── game.py        # ゲームAPI
│
├── frontend/                  # Phaser + Vite
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.js            # Phaserエントリー
│       └── scenes/
│           └── GameScene.js   # メインゲームシーン
│
└── README.md
```

---

## 🚀 起動方法

### 方法1: devcontainer（推奨）

1. VSCodeでフォルダを開く
2. `Reopen in Container` を選択
3. 自動でセットアップが実行される

```bash
# バックエンド起動
cd /app/backend
uvicorn app.main:app --reload --host 0.0.0.0

# フロントエンド起動（別ターミナル）
cd /app/frontend
npm run dev -- --host
```

### 方法2: ローカル

```bash
# バックエンド
cd backend
poetry install
poetry run uvicorn app.main:app --reload

# フロントエンド（別ターミナル）
cd frontend
npm install
npm run dev
```

---

## 🌐 アクセス

| サービス | URL |
|---------|-----|
| **ゲーム画面** | http://localhost:5173 |
| **API Docs** | http://localhost:8000/docs |
| **Health Check** | http://localhost:8000/health |

---

## 🔌 API エンドポイント

| Method | Endpoint | 説明 |
|--------|----------|------|
| GET | `/api/game/map` | 世界地図データ |
| GET | `/api/game/tile?x=&y=` | タイル情報 |
| GET | `/api/game/monsters` | モンスター一覧 |
| GET | `/api/game/monsters/{id}` | モンスター詳細 |
| POST | `/api/game/encounter` | ランダムエンカウント |
| GET | `/api/game/initial-state` | ゲーム初期状態（フロントエンド用） |

---

## 🎮 操作方法

| キー | 動作 |
|------|------|
| **W** / **↑** | 上に移動 |
| **S** / **↓** | 下に移動 |
| **A** / **←** | 左に移動 |
| **D** / **→** | 右に移動 |

---

## 🖼️ 表示内容

### 世界地図（6種類の地形）
- 🟢 草原（緑）
- 🔵 海（青）
- 🌲 森（深緑）
- ⛰️ 山（グレー）
- 🏜️ 砂漠（オレンジ）
- ❄️ 雪原（白）

### モンスター（5種類）
- 💧 スライム
- 👺 ゴブリン
- 🐉 ドラゴン
- 💀 スケルトン
- 👻 ゴースト

---

## 🛠️ カスタマイズ

### モンスターを追加（バックエンド）

`backend/app/api/game.py` の `MONSTERS` に追加:

```python
MONSTERS = {
    # ...既存のモンスター...
    "my_monster": {
        "id": "my_monster",
        "name": "マイモンスター",
        "hp": 50,
        "attack": 10,
        "defense": 5,
        "color": 0xFF0000,
        "terrains": ["grass"],
    },
}
```

### モンスターの描画（フロントエンド）

`frontend/src/scenes/GameScene.js` の `drawMonster` に追加:

```javascript
case 'my_monster':
  g.fillStyle(0xFF0000, 1);
  g.fillCircle(0, 0, 6*s);
  break;
```

---

## 📝 技術スタック

- **Backend**: FastAPI, Python 3.12
- **Frontend**: Phaser 3, Vite, JavaScript
- **Container**: Docker, devcontainer
