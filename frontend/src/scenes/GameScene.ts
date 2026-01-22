import Phaser from 'phaser';
import type {
  GameInitialState,
  MonsterPosition,
  MonsterGraphics,
  PlayerGraphics,
  TileId,
} from '../types/game';

/**
 * メインゲームシーン
 * APIからデータを取得してドット絵RPGを描画
 */
export class GameScene extends Phaser.Scene {
  private readonly TILE_SIZE = 16;

  private gameData: GameInitialState | null = null;
  private player: PlayerGraphics | null = null;
  private monsters: MonsterGraphics[] = [];
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;
  private wasd: Record<string, Phaser.Input.Keyboard.Key> | null = null;

  constructor() {
    super({ key: 'GameScene' });
  }

  preload(): void {
    this.load.json('initialState', '/api/game/initial-state');
    this.load.on('loaderror', () => {
      console.error('Failed to load game data; using fallback.');
      this.gameData = this.getFallbackData();
    });
  }

  create(): void {
    const initialState = this.cache.json.get('initialState') as GameInitialState | undefined;
    this.gameData = this.gameData ?? initialState ?? this.getFallbackData();
    console.log('Game data loaded:', this.gameData);

    // マップ描画
    this.drawMap();

    // モンスター描画
    this.createMonsters();

    // プレイヤー作成
    this.createPlayer();

    // 入力設定
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys({
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
      }) as Record<string, Phaser.Input.Keyboard.Key>;
    }

  }

  update(): void {
    this.handlePlayerMovement();
    this.updateMonsterAnimations();
  }

  // ============================================
  // マップ描画
  // ============================================
  private drawMap(): void {
    if (!this.gameData) return;

    const { tiles, tileTypes } = this.gameData.map;
    const graphics = this.add.graphics();

    tiles.forEach((row, y) => {
      row.forEach((tileId, x) => {
        const tile = tileTypes[tileId];
        const px = x * this.TILE_SIZE;
        const py = y * this.TILE_SIZE;

        // 基本タイル
        graphics.fillStyle(tile.color, 1);
        graphics.fillRect(px, py, this.TILE_SIZE, this.TILE_SIZE);

        // 装飾
        this.drawTileDecoration(graphics, x, y, tileId, px, py);
      });
    });
  }

  private drawTileDecoration(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    tileId: TileId,
    px: number,
    py: number
  ): void {
    const s = this.TILE_SIZE / 8;  // スケール

    switch (tileId) {
      case 0:  // 草原 - 草
        if ((x + y) % 3 === 0) {
          graphics.fillStyle(0x19959C, 1);
          graphics.fillRect(px + 3 * s, py + 3 * s, 2 * s, 2 * s);
        }
        break;

      case 1:  // 海 - 波
        graphics.fillStyle(0x395C98, 1);
        const wave = (Math.floor(Date.now() / 500) + x) % 3;
        graphics.fillRect(px + (2 + wave) * s, py + 4 * s, 2 * s, 2 * s);
        break;

      case 2:  // 森 - 木
        graphics.fillStyle(0x70C6A9, 1);
        graphics.fillRect(px + 4 * s, py + 2 * s, 2 * s, 2 * s);
        graphics.fillStyle(0x8B4852, 1);
        graphics.fillRect(px + 4 * s, py + 5 * s, 2 * s, 2 * s);
        break;

      case 3:  // 山 - 三角
        graphics.lineStyle(2, 0xA3A3A3, 1);
        graphics.strokeTriangle(
          px + 8 * s, py + 1 * s,
          px + 2 * s, py + 12 * s,
          px + 14 * s, py + 12 * s
        );
        break;

      case 4:  // 砂漠 - 点
        if ((x + y) % 4 === 0) {
          graphics.fillStyle(0xE9C35B, 1);
          graphics.fillRect(px + 2 * s, py + 6 * s, 2 * s, 2 * s);
        }
        break;

      case 5:  // 雪 - 結晶
        if ((x + y) % 2 === 0) {
          graphics.fillStyle(0xA9C1FF, 1);
          graphics.fillRect(px + 4 * s, py + 4 * s, 2 * s, 2 * s);
        }
        break;
    }
  }

  // ============================================
  // プレイヤー
  // ============================================
  private createPlayer(): void {
    if (!this.gameData) return;

    const { x, y } = this.gameData.player;
    const px = x * this.TILE_SIZE + this.TILE_SIZE / 2;
    const py = y * this.TILE_SIZE + this.TILE_SIZE / 2;

    const graphics = this.add.graphics() as PlayerGraphics;
    graphics.setPosition(px, py);
    graphics.direction = 0;  // 0:下 1:左 2:右 3:上

    this.player = graphics;
    this.drawPlayer();
  }

  private drawPlayer(): void {
    if (!this.player) return;

    const g = this.player;
    g.clear();

    const s = 2;  // スケール

    // 体（服）- 薄青
    g.fillStyle(0xA9C1FF, 1);
    g.fillRect(-3 * s, -2 * s, 6 * s, 6 * s);

    // 頭 - 肌色
    g.fillStyle(0xEDC7B0, 1);
    g.fillCircle(0, -5 * s, 3 * s);

    // 髪 - 茶色
    g.fillStyle(0x8B4852, 1);
    g.fillRect(-3 * s, -8 * s, 6 * s, 2 * s);

    // 目 - 黒（向きで変化）
    g.fillStyle(0x000000, 1);
    if (this.player.direction === 0) {  // 下
      g.fillRect(-1 * s, -5 * s, 1 * s, 1 * s);
      g.fillRect(1 * s, -5 * s, 1 * s, 1 * s);
    } else if (this.player.direction === 1) {  // 左
      g.fillRect(-2 * s, -5 * s, 1 * s, 1 * s);
    } else if (this.player.direction === 2) {  // 右
      g.fillRect(2 * s, -5 * s, 1 * s, 1 * s);
    }
    // 上(3)は後ろ向きなので目なし

    // 足 - 茶色
    g.fillStyle(0x8B4852, 1);
    g.fillRect(-2 * s, 4 * s, 2 * s, 3 * s);
    g.fillRect(0 * s, 4 * s, 2 * s, 3 * s);
  }

  private handlePlayerMovement(): void {
    if (!this.player || !this.cursors || !this.wasd) return;

    const speed = 3;
    let moved = false;

    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      this.player.y -= speed;
      this.player.direction = 3;
      moved = true;
    }
    if (this.cursors.down.isDown || this.wasd.down.isDown) {
      this.player.y += speed;
      this.player.direction = 0;
      moved = true;
    }
    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.player.x -= speed;
      this.player.direction = 1;
      moved = true;
    }
    if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.player.x += speed;
      this.player.direction = 2;
      moved = true;
    }

    // 画面範囲制限
    this.player.x = Phaser.Math.Clamp(this.player.x, 16, 304);
    this.player.y = Phaser.Math.Clamp(this.player.y, 16, 224);

    if (moved) {
      this.drawPlayer();
    }
  }

  // ============================================
  // モンスター
  // ============================================
  private createMonsters(): void {
    if (!this.gameData) return;

    const { monsters, monsterData } = this.gameData;

    monsters.forEach((m: MonsterPosition) => {
      const px = m.x * this.TILE_SIZE + this.TILE_SIZE / 2;
      const py = m.y * this.TILE_SIZE + this.TILE_SIZE / 2;

      const graphics = this.add.graphics() as MonsterGraphics;
      graphics.setPosition(px, py);
      graphics.monsterType = m.type;
      graphics.monsterInfo = monsterData[m.type];
      graphics.animFrame = 0;

      this.monsters.push(graphics);
      this.drawMonster(graphics);
    });
  }

  private updateMonsterAnimations(): void {
    const frame = Math.floor(Date.now() / 300) % 2;

    this.monsters.forEach((m: MonsterGraphics) => {
      if (m.animFrame !== frame) {
        m.animFrame = frame;
        this.drawMonster(m);
      }
    });
  }

  private drawMonster(graphics: MonsterGraphics): void {
    const g = graphics;
    const type = g.monsterType;
    const f = g.animFrame;
    const s = 2;  // スケール

    g.clear();

    switch (type) {
      case 'slime':
        this.drawSlime(g, f, s);
        break;
      case 'goblin':
        this.drawGoblin(g, f, s);
        break;
      case 'dragon':
        this.drawDragon(g, f, s);
        break;
      case 'skeleton':
        this.drawSkeleton(g, f, s);
        break;
      case 'ghost':
        this.drawGhost(g, f, s);
        break;
    }
  }

  private drawSlime(g: Phaser.GameObjects.Graphics, f: number, s: number): void {
    const bounce = f * s;
    // 本体（青）
    g.fillStyle(0x7696DE, 1);
    g.fillCircle(0, -bounce, 5 * s);
    // ハイライト
    g.fillStyle(0x395C98, 1);
    g.fillCircle(0, -bounce, 3 * s);
    // 目（白）
    g.fillStyle(0xEEEEEE, 1);
    g.fillRect(-2 * s, -2 * s - bounce, 1 * s, 1 * s);
    g.fillRect(2 * s, -2 * s - bounce, 1 * s, 1 * s);
  }

  private drawGoblin(g: Phaser.GameObjects.Graphics, f: number, s: number): void {
    // 体（緑）
    g.fillStyle(0x70C6A9, 1);
    g.fillRect(-3 * s, -2 * s, 6 * s, 6 * s);
    // 頭
    g.fillCircle(0, -5 * s, 4 * s);
    // 目（赤）
    g.fillStyle(0xD4186C, 1);
    g.fillRect(-2 * s, -5 * s, 1 * s, 1 * s);
    g.fillRect(1 * s, -5 * s, 1 * s, 1 * s);
    // 耳（三角）
    g.fillStyle(0x70C6A9, 1);
    g.fillTriangle(-5 * s, -5 * s, -3 * s, -8 * s, -3 * s, -5 * s);
    g.fillTriangle(4 * s, -5 * s, 2 * s, -8 * s, 2 * s, -5 * s);
  }

  private drawDragon(g: Phaser.GameObjects.Graphics, f: number, s: number): void {
    const wing = f * 3 * s;
    // 体（赤）
    g.fillStyle(0xD4186C, 1);
    g.fillRect(-4 * s, -2 * s, 8 * s, 6 * s);
    // 頭
    g.fillCircle(5 * s, -3 * s, 3 * s);
    // 目（黄）
    g.fillStyle(0xE9C35B, 1);
    g.fillRect(6 * s, -4 * s, 1 * s, 1 * s);
    // 翼
    g.fillStyle(0xD4186C, 1);
    g.fillTriangle(-2 * s, -2 * s, -6 * s, -8 * s - wing, 2 * s, -2 * s);
    // 尻尾
    g.lineStyle(2 * s, 0xD4186C, 1);
    g.lineBetween(-4 * s, 2 * s, -10 * s, 0);
    // 炎
    if (f === 1) {
      g.fillStyle(0xE9C35B, 1);
      g.fillRect(8 * s, -3 * s, 2 * s, 2 * s);
    }
  }

  private drawSkeleton(g: Phaser.GameObjects.Graphics, f: number, s: number): void {
    // 頭蓋骨（白）
    g.fillStyle(0xEEEEEE, 1);
    g.fillCircle(0, -6 * s, 4 * s);
    // 目（黒）
    g.fillStyle(0x000000, 1);
    g.fillRect(-2 * s, -6 * s, 1 * s, 1 * s);
    g.fillRect(1 * s, -6 * s, 1 * s, 1 * s);
    // 背骨
    g.lineStyle(2 * s, 0xEEEEEE, 1);
    g.lineBetween(0, -2 * s, 0, 4 * s);
    // 腕
    g.lineBetween(0, 0, -4 * s, -2 * s + f * s);
    g.lineBetween(0, 0, 4 * s, -2 * s - f * s);
    // 足
    g.lineBetween(0, 4 * s, -2 * s, 8 * s);
    g.lineBetween(0, 4 * s, 2 * s, 8 * s);
  }

  private drawGhost(g: Phaser.GameObjects.Graphics, f: number, s: number): void {
    const float = f * 2 * s;
    // 本体（薄青）
    g.fillStyle(0xA9C1FF, 1);
    g.fillCircle(0, -4 * s - float, 5 * s);
    g.fillRect(-5 * s, -4 * s - float, 10 * s, 8 * s);
    // 目（紺）
    g.fillStyle(0x2B335F, 1);
    g.fillRect(-2 * s, -5 * s - float, 1 * s, 1 * s);
    g.fillRect(2 * s, -5 * s - float, 1 * s, 1 * s);
    // 裾のギザギザ
    for (let i = -4; i <= 4; i += 2) {
      g.fillStyle(0xA9C1FF, 1);
      g.fillRect(i * s, 4 * s - float + (Math.abs(i) % 2) * s, 2 * s, 2 * s);
    }
  }

  // ============================================
  // フォールバックデータ
  // ============================================
  private getFallbackData(): GameInitialState {
    return {
      map: {
        width: 20,
        height: 15,
        tileSize: 8,
        tiles: [
          [3, 3, 3, 2, 2, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 2, 3, 3, 3, 3],
          [3, 3, 2, 2, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 2, 2, 3, 3],
          [3, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 3],
          [2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2],
          [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
          [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
          [4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2],
          [4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 5],
          [4, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 5, 5],
          [1, 4, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 5, 5, 5],
          [1, 1, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 5, 5, 5, 5],
          [1, 1, 1, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 5, 5, 5, 5, 5],
          [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 5, 5, 5, 5, 5, 5],
          [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 2, 2, 5, 5, 5, 5, 5, 5, 5],
        ] as TileId[][],
        tileTypes: {
          0: { name: 'grass', nameJa: '草原', color: 0x70C6A9, walkable: true, encounterRate: 0.1 },
          1: { name: 'water', nameJa: '海', color: 0x7696DE, walkable: false, encounterRate: 0 },
          2: { name: 'forest', nameJa: '森', color: 0x19959C, walkable: true, encounterRate: 0.2 },
          3: { name: 'mountain', nameJa: '山', color: 0x395C98, walkable: false, encounterRate: 0 },
          4: { name: 'desert', nameJa: '砂漠', color: 0xD38441, walkable: true, encounterRate: 0.15 },
          5: { name: 'snow', nameJa: '雪原', color: 0xEEEEEE, walkable: true, encounterRate: 0.1 },
        },
      },
      monsters: [
        { x: 5, y: 3, type: 'slime' },
        { x: 15, y: 10, type: 'goblin' },
        { x: 3, y: 11, type: 'dragon' },
        { x: 12, y: 5, type: 'skeleton' },
        { x: 17, y: 12, type: 'ghost' },
      ],
      player: { x: 10, y: 7, hp: 100, maxHp: 100, level: 1 },
      monsterData: {
        slime: { id: 'slime', name: 'スライム', hp: 10, attack: 2, defense: 1, exp: 5, gold: 3, color: 0x7696DE, terrains: ['grass'] },
        goblin: { id: 'goblin', name: 'ゴブリン', hp: 25, attack: 5, defense: 3, exp: 15, gold: 10, color: 0x70C6A9, terrains: ['grass'] },
        dragon: { id: 'dragon', name: 'ドラゴン', hp: 100, attack: 20, defense: 15, exp: 500, gold: 200, color: 0xD4186C, terrains: ['mountain'] },
        skeleton: { id: 'skeleton', name: 'スケルトン', hp: 30, attack: 8, defense: 2, exp: 25, gold: 15, color: 0xEEEEEE, terrains: ['desert'] },
        ghost: { id: 'ghost', name: 'ゴースト', hp: 20, attack: 6, defense: 0, exp: 20, gold: 8, color: 0xA9C1FF, terrains: ['snow'] },
      },
    };
  }
}
