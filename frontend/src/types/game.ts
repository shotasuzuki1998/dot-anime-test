/**
 * ゲーム関連の型定義
 */

// タイルタイプ
export type TileId = 0 | 1 | 2 | 3 | 4 | 5;

export interface TileType {
  name: string;
  nameJa: string;
  color: number;
  walkable: boolean;
  encounterRate: number;
}

export type TileTypes = Record<TileId, TileType>;

// マップ
export interface MapData {
  width: number;
  height: number;
  tileSize: number;
  tiles: TileId[][];
  tileTypes: TileTypes;
}

// モンスター
export type MonsterType = 'slime' | 'goblin' | 'dragon' | 'skeleton' | 'ghost';

export interface MonsterData {
  id: MonsterType;
  name: string;
  hp: number;
  attack: number;
  defense: number;
  exp: number;
  gold: number;
  color: number;
  terrains: string[];
}

export interface MonsterPosition {
  x: number;
  y: number;
  type: MonsterType;
}

// プレイヤー
export interface Player {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  level: number;
}

// ゲーム初期状態（APIレスポンス）
export interface GameInitialState {
  map: MapData;
  monsters: MonsterPosition[];
  player: Player;
  monsterData: Record<MonsterType, MonsterData>;
}

// エンカウント
export interface EncounterRequest {
  terrain: string;
  playerLevel: number;
}

export interface EncounterResponse {
  encountered: boolean;
  monster?: MonsterData;
  message: string;
}

// Phaserで使うモンスターGraphics拡張
export interface MonsterGraphics extends Phaser.GameObjects.Graphics {
  monsterType: MonsterType;
  monsterInfo: MonsterData;
  animFrame: number;
}

// プレイヤーGraphics拡張
export interface PlayerGraphics extends Phaser.GameObjects.Graphics {
  direction: number; // 0:下 1:左 2:右 3:上
}