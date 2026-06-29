import TA_sceneMenu from './scenes/TA_sceneMenu.js';
import TA_sceneGame from './scenes/TA_sceneGame.js';
import TA_sceneGameOver from './scenes/TA_sceneGameOver.js';

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',

    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },

    scene: [
        TA_sceneMenu,
        TA_sceneGame,
        TA_sceneGameOver
    ]
};

new Phaser.Game(config);