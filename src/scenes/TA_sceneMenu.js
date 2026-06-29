import {
    TA_PALETTE,
    addCrystalDust,
    addEtherealOrbs,
    addAuroraPrism,
    addVignette,
    addArtDecoBorder,
    createGlassPanel,
    createNeonButton,
    addFloatingRunes,
    addShimmer,
} from './TA_visualUtils.js';

export default class TA_sceneMenu extends Phaser.Scene {
    constructor() {
        super('TA_sceneMenu');
    }

    create() {
        // ── Background multi-layer ──
        const bg = this.add.graphics();
        bg.fillGradientStyle(TA_PALETTE.bgDeep, TA_PALETTE.bgDeep, TA_PALETTE.bgMid, TA_PALETTE.bgAccent, 1);
        bg.fillRect(0, 0, 800, 600);

        addEtherealOrbs(this, [0x2a0455, 0x550830, 0x080c44, 0x38043a, 0x04244a], 6);
        addAuroraPrism(this, 800, 1);
        addCrystalDust(this, { count: 90 });
        addVignette(this, 800, 600, 0.55);

        // Art Deco thin frame
        addArtDecoBorder(this, 800, 600, 98);

        // ── Centerpiece: Crown / Title halo ──
        // Radial ring under title
        for (let r = 0; r < 3; r++) {
            const ring = this.add.graphics().setDepth(2).setBlendMode(Phaser.BlendModes.ADD);
            ring.lineStyle(1 - r * 0.25, TA_PALETTE.roseGold, 0.12 - r * 0.03);
            ring.strokeCircle(400, 155, 130 + r * 28);
            this.tweens.add({
                targets: ring,
                scaleX: 1.06 + r * 0.04,
                scaleY: 1.06 + r * 0.04,
                alpha: 0.5 + r * 0.1,
                duration: 2200 + r * 600,
                yoyo: true,
                repeat: -1,
                delay: r * 400,
                ease: 'Sine.easeInOut'
            });
        }

        // Soft amethyst halo
        const halo = this.add.circle(400, 155, 145, TA_PALETTE.amethyst, 0.08)
            .setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
            targets: halo,
            scaleX: 1.2,
            scaleY: 1.2,
            alpha: 0.16,
            duration: 1800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        addFloatingRunes(this, 400, 155, { count: 10, radius: 210 });

        // ── Separator line – Art Deco style ──
        const sepGfx = this.add.graphics().setDepth(4);
        // Left wing
        sepGfx.lineStyle(0.75, TA_PALETTE.roseDim, 0.55);
        sepGfx.lineBetween(60, 155, 218, 155);
        sepGfx.lineStyle(0.5, TA_PALETTE.roseDim, 0.3);
        sepGfx.lineBetween(60, 159, 200, 159);
        // Right wing
        sepGfx.lineStyle(0.75, TA_PALETTE.roseDim, 0.55);
        sepGfx.lineBetween(582, 155, 740, 155);
        sepGfx.lineStyle(0.5, TA_PALETTE.roseDim, 0.3);
        sepGfx.lineBetween(600, 159, 740, 159);
        // Diamond center pip
        sepGfx.fillStyle(TA_PALETTE.roseGold, 1);
        sepGfx.fillTriangle(396, 148, 404, 148, 400, 154);
        sepGfx.fillTriangle(396, 162, 404, 162, 400, 156);

        // ── Title ──
        const title = this.add.text(400, 104, 'CATCH  THE  STAR', {
            fontSize: '54px',
            fill: '#f0a080',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold',
            letterSpacing: 6,
            stroke: '#0d0010',
            strokeThickness: 6,
            shadow: { offsetX: 0, offsetY: 6, color: '#6a1fa3', blur: 22, fill: true }
        }).setOrigin(0.5).setDepth(5);

        addShimmer(this, title, ['#f0a080', '#ffd4b8', '#c77dff', '#f0a080', '#e0aaff'], 700);

        this.tweens.add({
            targets: title,
            y: 100,
            duration: 2200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Sub-tagline
        this.add.text(400, 175, '◆   Celestial Collection  ·  Edition Royale   ◆', {
            fontSize: '13px',
            fill: '#7a5570',
            fontFamily: '"Georgia", serif',
            fontStyle: 'italic',
            letterSpacing: 3
        }).setOrigin(0.5).setDepth(4).setAlpha(0.7);

        // ── High Score Panel ──
        createGlassPanel(this, 245, 200, 310, 118, {
            borderColor: TA_PALETTE.roseGold,
            radius: 14,
            depth: 5
        });

        this.add.text(400, 219, '♛   HIGH SCORE   ♛', {
            fontSize: '15px',
            fill: '#f0a080',
            fontFamily: '"Georgia", serif',
            letterSpacing: 4
        }).setOrigin(0.5).setDepth(6);

        // Thin divider inside panel
        const div = this.add.graphics().setDepth(6);
        div.lineStyle(0.5, TA_PALETTE.roseDim, 0.5);
        div.lineBetween(270, 237, 530, 237);

        const highScore = localStorage.getItem('TA_highScore') || 0;
        const hsText = this.add.text(400, 267, `${highScore}`, {
            fontSize: '46px',
            fill: '#ffd4b8',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold',
            shadow: { offsetX: 0, offsetY: 4, color: '#9b5de5', blur: 18, fill: true }
        }).setOrigin(0.5).setDepth(6);

        // Subtle breathe
        this.tweens.add({ targets: hsText, alpha: 0.78, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // ── Start Button ──
        const startBtn = createNeonButton(this, 400, 390, '◆   MULAI PERMAINAN   ◆', {
            width: 340,
            height: 62,
            fontSize: '22px',
            baseColor: 0x1a0830,
            hoverColor: 0x3d1060,
            textColor: '#f0d0ff',
            ringColor: TA_PALETTE.roseGold
        });

        startBtn.on('pointerdown', () => {
            this.cameras.main.fadeOut(480, 5, 2, 12);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('TA_sceneGame');
            });
        });

        // ── Instruction Panels – pill style ──
        const instrStyle = {
            borderColor: TA_PALETTE.amethyst,
            radius: 20,
            depth: 3,
            fillAlpha: 0.55
        };

        createGlassPanel(this, 115, 460, 570, 36, instrStyle);
        this.add.text(400, 478, '◈  Gerakkan mouse atau ← → untuk menangkap bintang emas', {
            fontSize: '13px',
            fill: '#c8b8ff',
            fontFamily: '"Georgia", serif'
        }).setOrigin(0.5).setDepth(4);

        createGlassPanel(this, 200, 505, 400, 36, {
            ...instrStyle,
            borderColor: TA_PALETTE.danger
        });
        this.add.text(400, 523, '✦  Hindari bintang merah sepenuhnya!', {
            fontSize: '14px',
            fill: '#ff9090',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(4);

        createGlassPanel(this, 265, 550, 270, 30, {
            ...instrStyle,
            borderColor: TA_PALETTE.lavender
        });
        this.add.text(400, 565, '◆  Combo = pengganda poin berlipat', {
            fontSize: '12px',
            fill: '#c77dff',
            fontFamily: '"Georgia", serif'
        }).setOrigin(0.5).setDepth(4);

        // Version stamp
        this.add.text(788, 590, 'v3.0 Royal', {
            fontSize: '10px',
            fill: '#3a2040',
            fontFamily: '"Georgia", serif',
            letterSpacing: 1
        }).setOrigin(1, 1).setDepth(101);

        this.cameras.main.fadeIn(450, 5, 2, 12);
    }
}