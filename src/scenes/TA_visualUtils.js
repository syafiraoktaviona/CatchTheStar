// ============================================================
// TA_visualUtils.js  –  v3.0  DARK ROYAL CELESTIAL
// Tema: Amethyst × Rose Gold × Onyx — 100% baru
// ============================================================

export const TA_PALETTE = {
    // Background
    bgDeep: 0x050208,
    bgMid: 0x0d0520,
    bgAccent: 0x180830,

    // Rose Gold hierarchy
    roseGold: 0xf0a080,
    roseLight: 0xffd4b8,
    roseDim: 0xa05038,

    // Amethyst
    amethyst: 0x9b5de5,
    violet: 0x6a1fa3,
    lavender: 0xc77dff,
    lilac: 0xe0aaff,

    // Accent neon
    crystal: 0x00f5d4,
    moonbeam: 0xf8f0ff,
    ember: 0xff6b6b,
    sapphire: 0x4895ef,

    // UI
    glass: 0x0a0415,
    border: 0x7b2fff,
    danger: 0xff3864,
    success: 0x06d6a0,
};

// ─────────────────────────────────────────────────────────
// VIGNETTE – lebih dalam, tepi hampir hitam total
// ─────────────────────────────────────────────────────────
export function addVignette(scene, width = 800, height = 600, strength = 0.6, depth = 100) {
    const key = `RV_vignette_${Math.round(strength * 100)}`;
    if (!scene.textures.exists(key)) {
        const ct = scene.textures.createCanvas(key, width, height);
        const ctx = ct.getContext();
        const g = ctx.createRadialGradient(
            width / 2, height / 2, height * 0.18,
            width / 2, height / 2, width * 0.82
        );
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.55, `rgba(4,1,10,${strength * 0.4})`);
        g.addColorStop(1, `rgba(2,0,8,${strength})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        ct.refresh();
    }
    return scene.add.image(width / 2, height / 2, key).setDepth(depth);
}

// ─────────────────────────────────────────────────────────
// CRYSTAL DUST – pengganti starfield, partikel geometrik
// ─────────────────────────────────────────────────────────
export function addCrystalDust(scene, options = {}) {
    const {
        count = 70,
            area = { w: 800, h: 600 },
            depth = 0,
            shootingStars = true
    } = options;

    for (let i = 0; i < count; i++) {
        const x = Phaser.Math.Between(0, area.w);
        const y = Phaser.Math.Between(0, area.h);
        const sz = Phaser.Math.Between(1, 3);
        const colors = [0xf0a080, 0xc77dff, 0x00f5d4, 0xffffff, 0x9b5de5];
        const color = colors[Phaser.Math.Between(0, colors.length - 1)];
        const alpha = Phaser.Math.FloatBetween(0.06, 0.5);

        let dot;
        if (Math.random() > 0.6) {
            // Diamond shape
            dot = scene.add.rectangle(x, y, sz, sz, color, alpha).setDepth(depth);
            dot.setAngle(45);
        } else {
            dot = scene.add.circle(x, y, sz * 0.7, color, alpha).setDepth(depth);
        }

        scene.tweens.add({
            targets: dot,
            alpha: { from: alpha, to: 0.02 },
            scaleX: Phaser.Math.FloatBetween(0.7, 1.3),
            scaleY: Phaser.Math.FloatBetween(0.7, 1.3),
            duration: Phaser.Math.Between(1500, 4000),
            yoyo: true,
            repeat: -1,
            delay: Phaser.Math.Between(0, 3000)
        });
    }

    if (shootingStars) {
        scene.time.addEvent({
            delay: Phaser.Math.Between(3000, 6000),
            loop: true,
            callback: () => _spawnMeteor(scene, area, depth)
        });
    }
}

function _spawnMeteor(scene, area, depth) {
    const sx = Phaser.Math.Between(0, area.w * 0.5);
    const sy = Phaser.Math.Between(0, area.h * 0.15);
    const colors = [0xf0a080, 0xc77dff, 0x00f5d4];
    const col = colors[Phaser.Math.Between(0, 2)];

    const streak = scene.add.rectangle(sx, sy, 100, 1.5, col, 0.75).setDepth(depth);
    streak.setAngle(22);
    streak.setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
        targets: streak,
        x: sx + 320,
        y: sy + 210,
        alpha: 0,
        scaleX: 0.2,
        duration: 700,
        ease: 'Cubic.easeIn',
        onComplete: () => streak.destroy()
    });

    // Tiny sparkle at tail
    const spark = scene.add.circle(sx, sy, 3, col, 0.9).setDepth(depth).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
        targets: spark,
        x: sx + 320,
        y: sy + 210,
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: 500,
        ease: 'Quad.easeIn',
        onComplete: () => spark.destroy()
    });
}

// ─────────────────────────────────────────────────────────
// AURORA PRISM – streak horizontal seperti tirai hologram
// ─────────────────────────────────────────────────────────
export function addAuroraPrism(scene, width = 800, depth = 1) {
    const bands = [
        { y: 55, color: TA_PALETTE.amethyst, alpha: 0.055, w: 750, h: 100 },
        { y: 110, color: TA_PALETTE.roseGold, alpha: 0.04, w: 520, h: 70 },
        { y: 35, color: TA_PALETTE.crystal, alpha: 0.03, w: 640, h: 55 },
        { y: 170, color: TA_PALETTE.violet, alpha: 0.03, w: 400, h: 45 },
    ];

    bands.forEach((b, idx) => {
        const gfx = scene.add.graphics().setDepth(depth).setBlendMode(Phaser.BlendModes.ADD);
        gfx.fillStyle(b.color, b.alpha);
        gfx.fillEllipse(width / 2, b.y, b.w, b.h);

        scene.tweens.add({
            targets: gfx,
            x: Phaser.Math.Between(-60, 60),
            scaleX: Phaser.Math.FloatBetween(1.08, 1.25),
            alpha: b.alpha * 2.2,
            duration: Phaser.Math.Between(5000, 9000),
            yoyo: true,
            repeat: -1,
            delay: idx * 1100,
            ease: 'Sine.easeInOut'
        });
    });
}

// ─────────────────────────────────────────────────────────
// ETHEREAL ORBS – pengganti nebula, warna lebih gelap dan mewah
// ─────────────────────────────────────────────────────────
export function addEtherealOrbs(scene, colors, count = 5, area = { w: 800, h: 600 }) {
    const defaultColors = [0x3a0a6a, 0x6a1020, 0x0a1a5a, 0x4a0a3a, 0x0a3a4a];
    const useColors = colors || defaultColors;

    for (let i = 0; i < count; i++) {
        const color = useColors[i % useColors.length];
        const x = Phaser.Math.Between(60, area.w - 60);
        const y = Phaser.Math.Between(60, area.h - 60);
        const r = Phaser.Math.Between(90, 180);

        const orb = scene.add.circle(x, y, r, color, 0.09);
        orb.setBlendMode(Phaser.BlendModes.ADD);

        // Inner bright core
        const core = scene.add.circle(x, y, r * 0.35, color, 0.15);
        core.setBlendMode(Phaser.BlendModes.ADD);

        scene.tweens.add({
            targets: [orb, core],
            x: x + Phaser.Math.Between(-100, 100),
            y: y + Phaser.Math.Between(-60, 60),
            scaleX: Phaser.Math.FloatBetween(1.15, 1.6),
            scaleY: Phaser.Math.FloatBetween(1.15, 1.6),
            duration: Phaser.Math.Between(8000, 14000),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: i * 700
        });
    }
}

// ─────────────────────────────────────────────────────────
// ART DECO BORDER – frame tipis di tepi layar
// ─────────────────────────────────────────────────────────
export function addArtDecoBorder(scene, width = 800, height = 600, depth = 99) {
    const g = scene.add.graphics().setDepth(depth);

    // Outer frame
    g.lineStyle(1, TA_PALETTE.roseDim, 0.35);
    g.strokeRect(8, 8, width - 16, height - 16);

    // Inner frame
    g.lineStyle(0.5, TA_PALETTE.roseGold, 0.18);
    g.strokeRect(14, 14, width - 28, height - 28);

    // Corner ornaments
    const corners = [
        [8, 8],
        [width - 8, 8],
        [8, height - 8],
        [width - 8, height - 8]
    ];
    corners.forEach(([cx, cy]) => {
        const sx = cx < width / 2 ? 1 : -1;
        const sy = cy < height / 2 ? 1 : -1;

        g.lineStyle(1.5, TA_PALETTE.roseGold, 0.6);
        g.lineBetween(cx, cy, cx + sx * 22, cy);
        g.lineBetween(cx, cy, cx, cy + sy * 22);

        // Diamond pip
        g.fillStyle(TA_PALETTE.roseGold, 0.8);
        g.fillRect(cx - 2, cy - 2, 4, 4);
    });

    // Top center ornament
    g.lineStyle(1, TA_PALETTE.roseDim, 0.4);
    g.lineBetween(width / 2 - 60, 8, width / 2 - 12, 8);
    g.lineBetween(width / 2 + 12, 8, width / 2 + 60, 8);
    g.fillStyle(TA_PALETTE.amethyst, 0.9);
    g.fillRect(width / 2 - 4, 6, 8, 4);
}

// ─────────────────────────────────────────────────────────
// FLOOR LINE – pengganti garis batas, holographic ripple
// ─────────────────────────────────────────────────────────
export function addFloorLine(scene, width = 800, y = 575, depth = 6) {
    // Wide glow base
    const glowWide = scene.add.graphics().setDepth(depth).setBlendMode(Phaser.BlendModes.ADD);
    glowWide.fillStyle(TA_PALETTE.amethyst, 0.04);
    glowWide.fillRect(0, y - 18, width, 36);

    // Main line – rose gold
    const line = scene.add.graphics().setDepth(depth + 1);
    line.lineStyle(1.5, TA_PALETTE.roseGold, 0.55);
    line.lineBetween(0, y, width, y);

    // Thin amethyst line above
    const line2 = scene.add.graphics().setDepth(depth + 1);
    line2.lineStyle(0.5, TA_PALETTE.lavender, 0.3);
    line2.lineBetween(0, y - 3, width, y - 3);

    // Ripple animation
    scene.tweens.add({
        targets: glowWide,
        alpha: { from: 0.7, to: 1.6 },
        scaleY: 1.4,
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
    });

    // Travelling highlight
    const highlight = scene.add.rectangle(-80, y, 160, 2, TA_PALETTE.roseLight, 0.55)
        .setDepth(depth + 2)
        .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
        targets: highlight,
        x: width + 80,
        duration: 2800,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: 500
    });

    return { glowWide, line };
}

// ─────────────────────────────────────────────────────────
// LUXURY GLASS PANEL – onyx + rose gold border
// ─────────────────────────────────────────────────────────
export function createGlassPanel(scene, x, y, width, height, options = {}) {
    const {
        radius = 12,
            fillColor = TA_PALETTE.glass,
            fillAlpha = 0.75,
            borderColor = TA_PALETTE.roseGold,
            borderAlpha = 0.7,
            depth = 5,
            accentLine = true
    } = options;

    // Outer glow
    const outerGlow = scene.add.graphics().setDepth(depth - 0.2);
    outerGlow.fillStyle(borderColor, 0.06);
    outerGlow.fillRoundedRect(x - 12, y - 12, width + 24, height + 24, radius + 12);

    // Main panel
    const panel = scene.add.graphics().setDepth(depth);
    panel.fillStyle(fillColor, fillAlpha);
    panel.fillRoundedRect(x, y, width, height, radius);

    // Border – double line for luxury feel
    panel.lineStyle(1.5, borderColor, borderAlpha);
    panel.strokeRoundedRect(x, y, width, height, radius);
    panel.lineStyle(0.5, 0xffffff, 0.08);
    panel.strokeRoundedRect(x + 2, y + 2, width - 4, height - 4, radius - 2);

    // Top sheen – diagonal light
    const sheen = scene.add.graphics().setDepth(depth + 0.1);
    sheen.fillStyle(0xffffff, 0.04);
    sheen.fillRoundedRect(x + 4, y + 4, width - 8, height * 0.28, radius - 5);

    // Optional accent line (thin colored line at very top)
    if (accentLine) {
        const acc = scene.add.graphics().setDepth(depth + 0.2);
        acc.lineStyle(1.5, borderColor, 0.9);
        acc.lineBetween(x + radius, y, x + width - radius, y);
    }

    return { outerGlow, panel, sheen };
}

// ─────────────────────────────────────────────────────────
// ROYAL BUTTON – hexagonal corner cuts, rose gold ring
// ─────────────────────────────────────────────────────────
export function createNeonButton(scene, x, y, label, options = {}) {
    const {
        width = 260, height = 56,
            baseColor = 0x1a0830,
            hoverColor = 0x3d1060,
            textColor = '#f0d0ff',
            fontSize = '24px',
            ringColor = TA_PALETTE.roseGold,
            depth = 10
    } = options;

    const container = scene.add.container(x, y).setDepth(depth);

    // Outer pulse ring
    const ring = scene.add.graphics();
    ring.lineStyle(1.5, ringColor, 0.5);
    ring.strokeRoundedRect(-width / 2 - 8, -height / 2 - 8, width + 16, height + 16, 16);
    container.add(ring);

    scene.tweens.add({
        targets: ring,
        scaleX: 1.08,
        scaleY: 1.18,
        alpha: 0.15,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
    });

    const bg = scene.add.graphics();
    const drawBg = (color) => {
        bg.clear();
        // Base fill
        bg.fillStyle(color, 1);
        bg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
        // Top glass sheen
        bg.fillStyle(0xffffff, 0.05);
        bg.fillRoundedRect(-width / 2 + 3, -height / 2 + 3, width - 6, height * 0.35, 8);
        // Rose gold border
        bg.lineStyle(1.5, ringColor, 0.8);
        bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);
        // Inner faint white border
        bg.lineStyle(0.5, 0xffffff, 0.12);
        bg.strokeRoundedRect(-width / 2 + 2, -height / 2 + 2, width - 4, height - 4, 9);

        // Corner diamonds
        const corners = [
            [-width / 2, -height / 2],
            [width / 2, -height / 2],
            [-width / 2, height / 2],
            [width / 2, height / 2]
        ];
        bg.fillStyle(ringColor, 0.9);
        corners.forEach(([cx, cy]) => {
            bg.fillRect(cx - 2, cy - 2, 4, 4);
        });
    };
    drawBg(baseColor);
    container.add(bg);

    // Monogram line above text
    const deco = scene.add.graphics();
    deco.lineStyle(0.5, ringColor, 0.45);
    deco.lineBetween(-width / 2 + 20, -4, width / 2 - 20, -4);
    container.add(deco);

    const text = scene.add.text(0, 2, label, {
        fontSize,
        fill: textColor,
        fontFamily: '"Georgia", serif',
        fontStyle: 'bold',
        letterSpacing: 2,
        shadow: { offsetX: 0, offsetY: 2, color: '#000', blur: 8, fill: true }
    }).setOrigin(0.5);
    container.add(text);

    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
        drawBg(hoverColor);
        scene.tweens.add({ targets: container, scaleX: 1.05, scaleY: 1.05, duration: 120, ease: 'Back.easeOut' });
    });
    container.on('pointerout', () => {
        drawBg(baseColor);
        scene.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 120 });
    });

    return container;
}

// ─────────────────────────────────────────────────────────
// FLOATING RUNES – pengganti sparkles, simbol geometrik
// ─────────────────────────────────────────────────────────
export function addFloatingRunes(scene, centerX, centerY, options = {}) {
    const { count = 8, radius = 200, depth = 3 } = options;
    const runes = ['◆', '◇', '⬡', '△', '▽', '✦', '⬟', '⬠'];
    const colors = ['#f0a080', '#c77dff', '#00f5d4', '#9b5de5', '#ffd4b8'];

    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const rx = centerX + Math.cos(angle) * radius;
        const ry = centerY + Math.sin(angle) * radius * 0.38;
        const rune = scene.add.text(rx, ry, runes[i % runes.length], {
            fontSize: `${Phaser.Math.Between(10, 18)}px`,
            fill: colors[i % colors.length]
        }).setOrigin(0.5).setAlpha(0.3).setDepth(depth);

        scene.tweens.add({
            targets: rune,
            y: ry - Phaser.Math.Between(12, 24),
            alpha: { from: 0.12, to: 0.6 },
            angle: Phaser.Math.Between(-15, 15),
            duration: Phaser.Math.Between(2000, 3500),
            yoyo: true,
            repeat: -1,
            delay: i * 220,
            ease: 'Sine.easeInOut'
        });
    }
}

// ─────────────────────────────────────────────────────────
// SHIMMER – transisi warna elegan
// ─────────────────────────────────────────────────────────
export function addShimmer(scene, textObj, colors, delay = 600) {
    let i = 0;
    scene.time.addEvent({
        delay,
        loop: true,
        callback: () => {
            i = (i + 1) % colors.length;
            textObj.setColor(colors[i]);
        }
    });
}

// ─────────────────────────────────────────────────────────
// SCREEN FLASH
// ─────────────────────────────────────────────────────────
export function flashScreen(scene, color = 0xffffff, alpha = 0.25, duration = 150) {
    const flash = scene.add.rectangle(400, 300, 800, 600, color, alpha).setDepth(90);
    scene.tweens.add({
        targets: flash,
        alpha: 0,
        duration,
        onComplete: () => flash.destroy()
    });
}

// ─────────────────────────────────────────────────────────
// DIFFICULTY BAR – crystal fill
// ─────────────────────────────────────────────────────────
export function createDifficultyBar(scene, x, y, width, options = {}) {
    const { depth = 6 } = options;

    const bg = scene.add.graphics().setDepth(depth);
    bg.fillStyle(0x080010, 0.85);
    bg.fillRoundedRect(x, y, width, 8, 4);
    bg.lineStyle(0.5, TA_PALETTE.roseDim, 0.5);
    bg.strokeRoundedRect(x, y, width, 8, 4);

    const bar = scene.add.graphics().setDepth(depth + 1);

    scene.add.text(x, y - 14, 'INTENSITY', {
        fontSize: '10px',
        fill: '#a07060',
        fontFamily: '"Georgia", serif',
        letterSpacing: 2
    }).setDepth(depth + 1);

    return {
        update(ratio) {
            bar.clear();
            const color = ratio < 0.35 ? TA_PALETTE.crystal :
                ratio < 0.7 ? TA_PALETTE.roseGold :
                TA_PALETTE.ember;
            bar.fillStyle(color, 0.85);
            bar.fillRoundedRect(x, y, Math.max(6, width * ratio), 8, 4);
            // Sheen
            bar.fillStyle(0xffffff, 0.18);
            bar.fillRoundedRect(x + 1, y + 1, Math.max(4, width * ratio - 2), 3, 3);
        }
    };
}

// ─────────────────────────────────────────────────────────
// NEW RECORD BADGE – crown motif
// ─────────────────────────────────────────────────────────
export function createNewRecordBadge(scene, x, y, depth = 8) {
    const badge = scene.add.text(x, y, '👑  REKOR BARU  👑', {
        fontSize: '14px',
        fill: '#0d0a00',
        fontFamily: '"Georgia", serif',
        fontStyle: 'bold',
        letterSpacing: 2,
        backgroundColor: '#f0a080',
        padding: { x: 16, y: 8 }
    }).setOrigin(0.5).setDepth(depth);

    scene.tweens.add({
        targets: badge,
        scaleX: 1.08,
        scaleY: 1.08,
        alpha: 0.85,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
    });

    return badge;
}

// ─────────────────────────────────────────────────────────
// PARTICLE HEX BURST – saat kena bintang emas
// ─────────────────────────────────────────────────────────
export function hexBurst(scene, x, y) {
    const numHex = 8;
    for (let i = 0; i < numHex; i++) {
        const angle = (i / numHex) * Math.PI * 2;
        const dist = Phaser.Math.Between(40, 110);
        const hex = scene.add.text(x, y, '◆', {
            fontSize: `${Phaser.Math.Between(10, 20)}px`,
            fill: '#f0a080'
        }).setOrigin(0.5).setDepth(25).setAlpha(0.9);

        scene.tweens.add({
            targets: hex,
            x: x + Math.cos(angle) * dist,
            y: y + Math.sin(angle) * dist,
            alpha: 0,
            scaleX: 0.2,
            scaleY: 0.2,
            duration: 600,
            ease: 'Quad.easeOut',
            onComplete: () => hex.destroy()
        });
    }
}

// ─────────────────────────────────────────────────────────
// ADDSTARFIELD alias (for backward compat inside sceneGame)
// ─────────────────────────────────────────────────────────
export function addStarfield(scene, options = {}) {
    return addCrystalDust(scene, options);
}

// ─────────────────────────────────────────────────────────
// ADDNEBULAORBS alias
// ─────────────────────────────────────────────────────────
export function addNebulaOrbs(scene, colors, count, area) {
    return addEtherealOrbs(scene, colors, count, area);
}

// ─────────────────────────────────────────────────────────
// ADDAURORA alias
// ─────────────────────────────────────────────────────────
export function addAurora(scene, width, depth) {
    return addAuroraPrism(scene, width, depth);
}