import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';

// ゲーム設定
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 320,   // 20タイル × 16px
  height: 240,  // 15タイル × 16px
  parent: 'game',
  pixelArt: true,  // ドット絵用（アンチエイリアス無効）
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [GameScene],
  backgroundColor: '#1a1a2e',
};

// ゲーム起動
new Phaser.Game(config);
