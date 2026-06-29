import {
    TA_PALETTE,
    addCrystalDust,
    addEtherealOrbs,
    addVignette,
    addArtDecoBorder,
    createGlassPanel,
    createNeonButton,
    createNewRecordBadge,
    flashScreen
} from './TA_visualUtils.js';

export default class TA_sceneGameOver extends Phaser.Scene {
    constructor() {
        super('TA_sceneGameOver');
    }

    init(data) {
        this.finalScore = data.score || 0;
        this.isNewHighScore = !!data.isNewHighScore;
    }

    create() {
        // ── Background: sangat gelap, hampir onyx ──
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x03000a, 0x03000a, 0x0d0018, 0x060010, 1);
        bg.fillRect(0, 0, 800, 600);

        // Sedikit orbs – muram, merah tua dan violet gelap
        addEtherealOrbs(this, [0x3a0015, 0x1a0030, 0x2a000a, 0x0a001a], 4);
        addCrystalDust(this, { count: 35, shootingStars: false });
        addVignette(this, 800, 600, 0.72);

        // Art Deco border – sedikit redup
        addArtDecoBorder(this, 800, 600, 97);

        // ── Falling ash particles ──
        for (let i = 0; i < 22; i++) {
            const x = Phaser.Math.Between(0, 800);
            const y = Phaser.Math.Between(-40, 600);
            const sz = Phaser.Math.Between(1, 2);
            const ash = this.add.rectangle(x, y, sz, sz, 0xff4466, Phaser.Math.FloatBetween(0.08, 0.22))
                .setBlendMode(Phaser.BlendModes.ADD).setAngle(45);
            this.tweens.add({
                targets: ash,
                y: 660,
                x: x + Phaser.Math.Between(-30, 30),
                alpha: 0,
                duration: Phaser.Math.Between(2500, 6000),
                repeat: -1,
                delay: Phaser.Math.Between(0, 3000),
                ease: 'Linear'
            });
        }

        // ── Camera shudder ──
        this.cameras.main.shake(180, 0.006);
        flashScreen(this, 0x9b0030, 0.18, 300);

        // ── Central halo ──
        const halo = this.add.circle(400, 125, 130, TA_PALETTE.danger, 0.07)
            .setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
            targets: halo,
            scaleX: 1.25,
            scaleY: 1.25,
            alpha: 0.16,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // ── Decorative wings kiri-kanan ──
        const wings = this.add.graphics().setDepth(4);
        wings.lineStyle(0.75, TA_PALETTE.danger, 0.45);
        wings.lineBetween(55, 125, 215, 125);
        wings.lineBetween(55, 129, 195, 129);
        wings.lineBetween(585, 125, 745, 125);
        wings.lineBetween(605, 129, 745, 129);
        wings.fillStyle(TA_PALETTE.danger, 0.9);
        wings.fillTriangle(395, 118, 405, 118, 400, 124);
        wings.fillTriangle(395, 132, 405, 132, 400, 126);

        // ── GAME OVER title – beda: pakai serif + tracking lebar ──
        const goText = this.add.text(400, 112, 'G A M E   O V E R', {
            fontSize: '52px',
            fill: '#ff3864',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold',
            letterSpacing: 8,
            stroke: '#040008',
            strokeThickness: 8,
            shadow: { offsetX: 0, offsetY: 8, color: '#6a0020', blur: 24, fill: true }
        }).setOrigin(0.5).setDepth(5);

        this.tweens.add({
            targets: goText,
            scaleX: 1.04,
            scaleY: 1.04,
            duration: 700,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Sub ──
        this.add.text(400, 162, '— The stars fade. The night endures. —', {
            fontSize: '13px',
            fill: '#6a2030',
            fontFamily: '"Georgia", serif',
            fontStyle: 'italic',
            letterSpacing: 2
        }).setOrigin(0.5).setDepth(5).setAlpha(0.8);

        // ── Score Panel ──
        createGlassPanel(this, 225, 182, 350, 210, {
            borderColor: TA_PALETTE.danger,
            radius: 14,
            depth: 5
        });

        this.add.text(400, 202, '✦   SKOR AKHIR   ✦', {
            fontSize: '14px',
            fill: '#f0a080',
            fontFamily: '"Georgia", serif',
            letterSpacing: 4
        }).setOrigin(0.5).setDepth(6);

        // Divider inside panel
        this.add.graphics().setDepth(6).lineStyle(0.5, TA_PALETTE.roseDim, 0.4)
            .lineBetween(250, 220, 550, 220);

        // Score count-up
        const scoreDisplay = this.add.text(400, 258, '0', {
            fontSize: '56px',
            fill: '#ffd4b8',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold',
            shadow: { offsetX: 0, offsetY: 5, color: '#9b0030', blur: 18, fill: true }
        }).setOrigin(0.5).setDepth(6);

        const target = this.finalScore;
        let current = 0;
        const step = Math.max(1, Math.floor(target / 40));
        const timer = this.time.addEvent({
            delay: 28,
            repeat: 40,
            callback: () => {
                current = Math.min(target, current + step);
                scoreDisplay.setText(`${current}`);
                if (current >= target) timer.remove();
            }
        });

        // Divider
        this.add.graphics().setDepth(6).lineStyle(0.5, TA_PALETTE.roseDim, 0.35)
            .lineBetween(250, 310, 550, 310);

        // Best Score
        const highScore = localStorage.getItem('TA_highScore') || 0;
        this.add.text(400, 325, '♛   BEST SCORE   ♛', {
            fontSize: '13px',
            fill: '#f0a080',
            fontFamily: '"Georgia", serif',
            letterSpacing: 3
        }).setOrigin(0.5).setDepth(6);

        this.add.text(400, 353, `${highScore}`, {
            fontSize: '28px',
            fill: '#f0a080',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(6);

        // ── New Record Badge ──
        if (this.isNewHighScore && this.finalScore > 0) {
            createNewRecordBadge(this, 400, 398, 7);
        }

        // ── Buttons ──
        const playBtn = createNeonButton(this, 400, 462, '◆   MAIN LAGI   ◆', {
            width: 300,
            height: 58,
            fontSize: '22px',
            baseColor: 0x130820,
            hoverColor: 0x2a1045,
            textColor: '#ffd4b8',
            ringColor: TA_PALETTE.roseGold
        });

        playBtn.on('pointerdown', () => {
            this.cameras.main.fadeOut(480, 5, 2, 12);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('TA_sceneGame');
            });
        });

        const menuBtn = createNeonButton(this, 400, 530, '◇   MENU UTAMA   ◇', {
            width: 240,
            height: 46,
            fontSize: '17px',
            baseColor: 0x0d0418,
            hoverColor: 0x1a0830,
            textColor: '#a080c0',
            ringColor: TA_PALETTE.violet
        });

        menuBtn.on('pointerdown', () => {
            this.cameras.main.fadeOut(480, 5, 2, 12);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('TA_sceneMenu');
            });
        });

        this.cameras.main.fadeIn(380, 5, 2, 12);
    }
}