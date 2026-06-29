import {
    TA_PALETTE,
    addCrystalDust,
    addEtherealOrbs,
    addAuroraPrism,
    addVignette,
    addArtDecoBorder,
    addFloorLine,
    createGlassPanel,
    createDifficultyBar,
    flashScreen,
    hexBurst
} from './TA_visualUtils.js';

export default class TA_sceneGame extends Phaser.Scene {
    constructor() {
        super('TA_sceneGame');
        this.score = 0;
        this.highScore = 0;
        this.starSpeed = 200;
        this.spawnInterval = 1000;
        this.gameOver = false;
        this.combo = 0;
        this._maxSpeed = 700;
        this._minInterval = 300;
    }

    create() {
        this.score = 0;
        this.starSpeed = 200;
        this.spawnInterval = 1000;
        this.gameOver = false;
        this.combo = 0;

        // === Asset generation ===
        this.createChaliceAsset();
        this.createCrystalStarAsset();
        this.createVoidStarAsset();
        this.createBackgroundMusic();
        this.createSoundEffects();

        // ── Background ──
        const bg = this.add.graphics();
        bg.fillGradientStyle(TA_PALETTE.bgDeep, TA_PALETTE.bgDeep, TA_PALETTE.bgMid, TA_PALETTE.bgAccent, 1);
        bg.fillRect(0, 0, 800, 600);

        addEtherealOrbs(this, [0x1a0840, 0x0a1035, 0x280640, 0x03102a, 0x100a28], 5);
        addAuroraPrism(this, 800, 1);
        addCrystalDust(this, { count: 80, shootingStars: true });
        addVignette(this, 800, 600, 0.42);

        // Art Deco frame
        addArtDecoBorder(this, 800, 600, 97);

        // Holographic floor
        addFloorLine(this, 800, 574, 7);

        // === Audio ===
        this.bgMusic = this.sound.add('bgMusic', { loop: true, volume: 0.18 });
        this.bgMusic.play();

        // === Chalice shadow ===
        this.basketShadow = this.add.ellipse(400, 586, 62, 10, 0x000000, 0.35).setDepth(8);

        // === Player (chalice/cawan kristal) ===
        this.basket = this.physics.add.image(400, 548, 'basket');
        this.basket.setCollideWorldBounds(true);
        this.basket.body.setSize(58, 58);
        this.basket.setDepth(10);

        this.createChaliceAura();

        // Crystal trail on chalice
        this.basketTrail = this.add.particles(0, 0, 'star_gold', {
            speed: { min: 5, max: 20 },
            scale: { start: 0.09, end: 0 },
            alpha: { start: 0.55, end: 0 },
            lifespan: 280,
            frequency: 45,
            tint: [TA_PALETTE.roseGold, TA_PALETTE.lavender, TA_PALETTE.crystal],
            blendMode: 'ADD'
        }).setDepth(9);
        this.basketTrail.startFollow(this.basket, 0, 20);

        // ── HUD ──
        this._buildHUD();

        // === Stars ===
        this.stars = this.physics.add.group();
        this.physics.add.overlap(this.basket, this.stars, this.collectStar, null, this);

        // === Input ===
        this.input.on('pointermove', (pointer) => {
            if (!this.gameOver && pointer.x >= 0 && pointer.x <= 800) {
                this.basket.x = pointer.x;
            }
        });

        this.spawnTimer = this.time.addEvent({
            delay: this.spawnInterval,
            callback: this.spawnStar,
            callbackScope: this,
            loop: true
        });

        this.cursors = this.input.keyboard.createCursorKeys();
        this.cameras.main.fadeIn(380, 5, 2, 12);
    }

    // ─────────────────────────────────────────────
    // HUD – Royal style
    // ─────────────────────────────────────────────
    _buildHUD() {
        // ── Score Panel (kiri atas) ──
        createGlassPanel(this, 10, 10, 196, 100, {
            borderColor: TA_PALETTE.roseGold,
            depth: 5
        });

        this.add.text(22, 20, 'S  C  O  R  E', {
            fontSize: '11px',
            fill: '#a07060',
            fontFamily: '"Georgia", serif',
            letterSpacing: 4
        }).setDepth(6);

        // Thin divider under label
        this.add.graphics().setDepth(6).lineStyle(0.5, TA_PALETTE.roseDim, 0.4)
            .lineBetween(16, 34, 200, 34);

        this.scoreValue = this.add.text(22, 42, '0', {
            fontSize: '38px',
            fill: '#ffd4b8',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold',
            shadow: { offsetX: 0, offsetY: 3, color: '#9b5de5', blur: 10, fill: true }
        }).setDepth(6);

        // Multiplier badge (kanan dari panel)
        this.bonusPill = this.add.text(202, 14, '×1', {
            fontSize: '13px',
            fill: '#0d0a00',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold',
            backgroundColor: '#f0a080',
            padding: { x: 7, y: 4 }
        }).setOrigin(1, 0).setDepth(7);

        // ── Best Score Panel ──
        createGlassPanel(this, 10, 118, 196, 58, {
            borderColor: TA_PALETTE.amethyst,
            depth: 5
        });

        this.add.text(22, 126, '♛   BEST', {
            fontSize: '11px',
            fill: '#9b5de5',
            fontFamily: '"Georgia", serif',
            letterSpacing: 2
        }).setDepth(6);

        this.highScore = parseInt(localStorage.getItem('TA_highScore')) || 0;
        this.highScoreValue = this.add.text(22, 142, `${this.highScore}`, {
            fontSize: '22px',
            fill: '#c77dff',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold'
        }).setDepth(6);

        // ── Intensity Bar ──
        this.diffBar = createDifficultyBar(this, 10, 196, 196, { depth: 6 });
        this.diffBar.update(0);

        // ── Combo Panel (kanan atas) ──
        createGlassPanel(this, 594, 10, 196, 100, {
            borderColor: TA_PALETTE.crystal,
            depth: 5
        });

        this.add.text(692, 20, 'C  O  M  B  O', {
            fontSize: '11px',
            fill: '#009980',
            fontFamily: '"Georgia", serif',
            letterSpacing: 4
        }).setOrigin(0.5, 0).setDepth(6);

        this.add.graphics().setDepth(6).lineStyle(0.5, TA_PALETTE.crystal, 0.3)
            .lineBetween(600, 34, 784, 34);

        this.comboValue = this.add.text(692, 42, '×1', {
            fontSize: '38px',
            fill: '#00f5d4',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold',
            stroke: '#020810',
            strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(6);

        this.comboLabel = this.add.text(692, 86, '—', {
            fontSize: '11px',
            fill: '#007a66',
            fontFamily: '"Georgia", serif',
            letterSpacing: 2
        }).setOrigin(0.5, 1).setDepth(6);

        // ── Caught Counter Panel ──
        createGlassPanel(this, 594, 118, 196, 58, {
            borderColor: TA_PALETTE.lavender,
            depth: 5
        });

        this.add.text(692, 126, '◆   DITANGKAP', {
            fontSize: '11px',
            fill: '#7a50a0',
            fontFamily: '"Georgia", serif',
            letterSpacing: 2
        }).setOrigin(0.5, 0).setDepth(6);

        this.caughtValue = this.add.text(692, 143, '0', {
            fontSize: '22px',
            fill: '#e0aaff',
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold'
        }).setOrigin(0.5, 0).setDepth(6);

        this._caught = 0;
    }

    // ─────────────────────────────────────────────
    // ASSET: Chalice / Cawan Kristal
    // ─────────────────────────────────────────────
    createChaliceAsset() {
        const g = this.make.graphics({ add: false });
        const cx = 32;

        // === Shadow bawah ===
        g.fillStyle(0x0a0020, 0.5);
        g.fillEllipse(cx + 1, 63, 44, 10);

        // === Kaki (stem) – batang ramping ===
        g.fillStyle(0x8a4060, 1);
        g.fillRect(cx - 4, 44, 8, 20);
        // Highlight kaki
        g.fillStyle(0xf0a080, 0.3);
        g.fillRect(cx - 2, 44, 3, 20);

        // === Base (landasan lebar) ===
        g.fillStyle(0x6a2a48, 1);
        g.fillRoundedRect(cx - 20, 58, 40, 8, 4);
        g.fillStyle(0xf0a080, 0.25);
        g.fillRoundedRect(cx - 18, 59, 36, 4, 3);
        // Base outline
        g.lineStyle(1, TA_PALETTE.roseDim, 0.8);
        g.strokeRoundedRect(cx - 20, 58, 40, 8, 4);

        // === Mangkuk (cup) – trapezioid ===
        // Main body
        g.fillStyle(0x5a1840, 1);
        g.beginPath();
        g.moveTo(cx - 26, 44);
        g.lineTo(cx + 26, 44);
        g.lineTo(cx + 20, 14);
        g.lineTo(cx - 20, 14);
        g.closePath();
        g.fillPath();

        // Amethyst inner sheen
        g.fillStyle(0x9b5de5, 0.12);
        g.beginPath();
        g.moveTo(cx - 24, 44);
        g.lineTo(cx + 24, 44);
        g.lineTo(cx + 18, 16);
        g.lineTo(cx - 18, 16);
        g.closePath();
        g.fillPath();

        // Top rim highlight
        g.fillStyle(0xffd4b8, 0.5);
        g.fillRoundedRect(cx - 20, 12, 40, 6, 3);

        // Side highlight (left inner)
        g.fillStyle(0xf0a080, 0.18);
        g.fillRect(cx - 22, 18, 8, 22);

        // Cup outline
        g.lineStyle(1.5, TA_PALETTE.roseDim, 0.9);
        g.beginPath();
        g.moveTo(cx - 26, 44);
        g.lineTo(cx + 26, 44);
        g.lineTo(cx + 20, 14);
        g.lineTo(cx - 20, 14);
        g.closePath();
        g.strokePath();

        // Inner line
        g.lineStyle(0.5, 0xffffff, 0.1);
        g.beginPath();
        g.moveTo(cx - 23, 44);
        g.lineTo(cx + 23, 44);
        g.lineTo(cx + 17, 16);
        g.lineTo(cx - 17, 16);
        g.closePath();
        g.strokePath();

        // Crystal gem on stem
        g.fillStyle(TA_PALETTE.amethyst, 0.9);
        g.fillRect(cx - 4, 48, 8, 8);
        g.fillStyle(0xffffff, 0.35);
        g.fillRect(cx - 3, 49, 3, 3);
        g.lineStyle(1, TA_PALETTE.lavender, 0.7);
        g.strokeRect(cx - 4, 48, 8, 8);

        // Rose gold rim dots
        g.fillStyle(TA_PALETTE.roseGold, 0.9);
        for (let i = 0; i < 5; i++) {
            const rx = cx - 16 + i * 8;
            g.fillRect(rx - 1, 11, 2, 2);
        }

        g.generateTexture('basket', 64, 68);
        g.destroy();
    }

    // ─────────────────────────────────────────────
    // ASSET: Crystal Star (emas → kristal bening keunguan)
    // ─────────────────────────────────────────────
    createCrystalStarAsset() {
        const g = this.make.graphics({ add: false });
        const cx = 40,
            cy = 40,
            spikes = 6,
            radius = 28;
        const points = [];
        for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? radius : radius * 0.38;
            const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
            points.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
        }

        // Outer aura – rose gold tint
        g.fillStyle(0xf0a080, 0.07);
        g.fillCircle(cx, cy, 40);
        g.fillStyle(0xc77dff, 0.1);
        g.fillCircle(cx, cy, 32);

        // Main fill – pale amethyst
        g.fillStyle(0xd8b4fe, 1);
        g.beginPath();
        g.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
        g.closePath();
        g.fillPath();

        // Inner crystal gradient feel
        g.fillStyle(0xf0a080, 0.2);
        g.beginPath();
        g.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
        g.closePath();
        g.fillPath();

        // Rose gold outline
        g.lineStyle(1.5, 0xa06040, 0.85);
        g.beginPath();
        g.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
        g.closePath();
        g.strokePath();

        // Central gem
        g.fillStyle(TA_PALETTE.amethyst, 0.8);
        g.fillCircle(cx, cy, 7);
        g.fillStyle(0xffffff, 0.5);
        g.fillCircle(cx - 2, cy - 3, 2.5);
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(cx - 5, cy - 7, 2);
        g.fillStyle(0xffffff, 0.4);
        g.fillCircle(cx + 2, cy - 1, 3.5);

        g.generateTexture('star_gold', 80, 80);
        g.destroy();
    }

    // ─────────────────────────────────────────────
    // ASSET: Void Star (merah berbahaya → bintang kehancuran)
    // ─────────────────────────────────────────────
    createVoidStarAsset() {
        const g = this.make.graphics({ add: false });
        const cx = 40,
            cy = 40,
            spikes = 4,
            radius = 24;
        const points = [];
        for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? radius : radius * 0.3;
            const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 4;
            points.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
        }

        // Dark aura
        g.fillStyle(0xff0033, 0.1);
        g.fillCircle(cx, cy, 38);
        g.fillStyle(0x880011, 0.18);
        g.fillCircle(cx, cy, 28);

        // Main fill – deep crimson
        g.fillStyle(0xcc0022, 1);
        g.beginPath();
        g.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
        g.closePath();
        g.fillPath();

        // Inner highlight
        g.fillStyle(0xff4466, 0.35);
        g.beginPath();
        g.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
        g.closePath();
        g.fillPath();

        // Dark outline
        g.lineStyle(2, 0x660011, 0.9);
        g.beginPath();
        g.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
        g.closePath();
        g.strokePath();

        // !! Skull-ish center pattern
        g.fillStyle(0xff2244, 0.7);
        g.fillCircle(cx, cy, 8);
        g.fillStyle(0x000000, 0.6);
        g.fillCircle(cx - 3, cy - 1, 2);
        g.fillCircle(cx + 3, cy - 1, 2);
        g.lineStyle(1, 0x000000, 0.5);
        g.lineBetween(cx - 3, cy + 3, cx + 3, cy + 3);

        // Glint
        g.fillStyle(0xffffff, 0.55);
        g.fillCircle(cx - 7, cy - 9, 2);

        g.generateTexture('star_red', 80, 80);
        g.destroy();
    }

    createBackgroundMusic() {
        // ── Background Music: Ambient minor loop dengan melodi + bass drone + pad ──
        // Stereo 2-channel, 4 detik loop
        const ac = new(window.AudioContext || window.webkitAudioContext)();
        const sr = ac.sampleRate;
        const dur = 4.0;
        const buf = ac.createBuffer(2, sr * dur, sr);
        const L = buf.getChannelData(0);
        const R = buf.getChannelData(1);

        // --- Melody layer: minor pentatonic arpeggio naik-turun ---
        // A minor feel: A3 C4 D4 E4 G4 A4 G4 E4 D4 C4 ...
        const melody = [
            220.00, 261.63, 293.66, 329.63, 392.00,
            440.00, 392.00, 329.63, 293.66, 261.63,
            220.00, 246.94, 293.66, 369.99, 440.00,
            493.88, 440.00, 369.99
        ];
        const noteLen = 0.18;
        const noteGap = 0.04;
        let t0 = 0;
        for (let i = 0; i < melody.length; i++) {
            const freq = melody[i];
            const s = Math.round(t0 * sr);
            const e = Math.min(Math.round((t0 + noteLen) * sr), L.length);
            for (let j = s; j < e; j++) {
                const t = (j - s) / sr;
                const env = Math.exp(-t * 5.5);
                // Sine + slight 2nd harmonic for warmth
                const v = (Math.sin(2 * Math.PI * freq * t) * 0.8 +
                    Math.sin(2 * Math.PI * freq * 2 * t) * 0.12) * 0.10 * env;
                L[j] += v;
                R[j] += v * 0.92; // slight pan
            }
            t0 += noteLen + noteGap;
            if (t0 >= dur) t0 -= dur;
        }

        // --- Bass drone: A2 pedal tone, slow attack ---
        const bassFreq = 110.00; // A2
        for (let j = 0; j < L.length; j++) {
            const t = j / sr;
            const env = Math.min(t / 0.4, 1) * Math.max(0, 1 - (t - (dur - 0.3)) / 0.3);
            const v = (Math.sin(2 * Math.PI * bassFreq * t) * 0.55 +
                Math.sin(2 * Math.PI * bassFreq * 2 * t) * 0.2 +
                Math.sin(2 * Math.PI * bassFreq * 3 * t) * 0.08) * 0.055 * env;
            L[j] += v;
            R[j] += v;
        }

        // --- Pad layer: slow sine chord (A minor: A + C + E) ---
        const padNotes = [220, 261.63, 329.63];
        padNotes.forEach((freq, idx) => {
            for (let j = 0; j < L.length; j++) {
                const t = j / sr;
                const env = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.18 * t + idx * 1.2);
                const v = Math.sin(2 * Math.PI * freq * t) * 0.032 * env;
                L[j] += v * (idx === 0 ? 1.0 : 0.85);
                R[j] += v * (idx === 0 ? 0.85 : 1.0);
            }
        });

        // --- Subtle hi-shimmer: very soft high note sparkle ---
        const sparkFreqs = [1318.5, 987.77, 1174.66]; // E6, B5, D6
        sparkFreqs.forEach((freq, idx) => {
            const offset = idx * 0.55;
            const sOff = Math.round(offset * sr);
            for (let rep = 0; rep < 3; rep++) {
                const start = sOff + rep * Math.round(1.2 * sr);
                for (let j = start; j < Math.min(start + Math.round(0.12 * sr), L.length); j++) {
                    const t = (j - start) / sr;
                    const v = Math.sin(2 * Math.PI * freq * t) * 0.05 * Math.exp(-t * 18);
                    L[j] += v;
                    R[j] += v;
                }
            }
        });

        // Normalize
        let peak = 0;
        for (let j = 0; j < L.length; j++) peak = Math.max(peak, Math.abs(L[j]), Math.abs(R[j]));
        if (peak > 0.88) {
            const gain = 0.88 / peak;
            for (let j = 0; j < L.length; j++) { L[j] *= gain;
                R[j] *= gain; }
        }

        this.cache.audio.add('bgMusic', buf);
        ac.close();
    }

    createSoundEffects() {
        // ── Catch Sound: bright crystal chime + pitch-up sweep ──
        const ac1 = new(window.AudioContext || window.webkitAudioContext)();
        const sr1 = ac1.sampleRate;
        const catchBuf = ac1.createBuffer(1, sr1 * 0.38, sr1);
        const cd = catchBuf.getChannelData(0);
        for (let i = 0; i < cd.length; i++) {
            const t = i / sr1;
            // Freq sweep up (crystal tinkle)
            const freq = 880 + 1200 * t;
            const env = Math.exp(-t * 9);
            // Main tone + octave shimmer
            cd[i] = (Math.sin(2 * Math.PI * freq * t) * 0.55 +
                Math.sin(2 * Math.PI * freq * 2 * t) * 0.2 +
                Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.1) * 0.32 * env;
        }
        this.cache.audio.add('catchSound', catchBuf);
        ac1.close();

        // ── Game Over Sound: dramatic impact + descending minor chord decay ──
        const ac2 = new(window.AudioContext || window.webkitAudioContext)();
        const sr2 = ac2.sampleRate;
        const goDur = 2.2;
        const goBuf = ac2.createBuffer(1, sr2 * goDur, sr2);
        const gd = goBuf.getChannelData(0);

        // Layer 1: BOOM – low thud impact (80Hz, very short attack)
        for (let i = 0; i < gd.length; i++) {
            const t = i / sr2;
            if (t < 0.5) {
                const freq = 80 * Math.exp(-t * 5); // pitch drop
                gd[i] += Math.sin(2 * Math.PI * freq * t) * 0.55 * Math.exp(-t * 6);
            }
        }

        // Layer 2: mid crunch – distorted noise burst
        for (let i = 0; i < Math.round(0.25 * sr2); i++) {
            const t = i / sr2;
            const noise = (Math.random() * 2 - 1);
            gd[i] += noise * 0.3 * Math.exp(-t * 14);
        }

        // Layer 3: descending minor chord (A minor → dim) – ghostly wail
        // Notes: A3 → drop to E3 → C3
        const wailNotes = [
            { freq: 220.00, start: 0.05, dur: 1.8, amp: 0.18 }, // A3
            { freq: 164.81, start: 0.20, dur: 1.5, amp: 0.14 }, // E3
            { freq: 130.81, start: 0.38, dur: 1.3, amp: 0.12 }, // C3
            { freq: 110.00, start: 0.55, dur: 1.2, amp: 0.10 }, // A2
        ];
        wailNotes.forEach(({ freq, start, dur: d, amp }) => {
            const s = Math.round(start * sr2);
            const e = Math.min(Math.round((start + d) * sr2), gd.length);
            for (let j = s; j < e; j++) {
                const t = (j - s) / sr2;
                const env = Math.exp(-t * (1.2 / d));
                gd[j] += Math.sin(2 * Math.PI * freq * t) * amp * env;
            }
        });

        // Layer 4: high-freq screech (short, eerie)
        for (let i = 0; i < Math.round(0.18 * sr2); i++) {
            const t = i / sr2;
            const freq = 1800 - 1200 * t; // sweep down
            gd[i] += Math.sin(2 * Math.PI * freq * t) * 0.12 * Math.exp(-t * 12);
        }

        // Normalize gameover
        let peak2 = 0;
        for (let i = 0; i < gd.length; i++) peak2 = Math.max(peak2, Math.abs(gd[i]));
        if (peak2 > 0.9) {
            const g = 0.9 / peak2;
            for (let i = 0; i < gd.length; i++) gd[i] *= g;
        }

        this.cache.audio.add('gameoverSound', goBuf);
        ac2.close();
    }

    // ─────────────────────────────────────────────
    // Chalice Aura (pengganti basket glow)
    // ─────────────────────────────────────────────
    createChaliceAura() {
        // Wide ground glow
        this.basketGlow = this.add.ellipse(400, 548, 95, 28, TA_PALETTE.amethyst, 0.1);
        this.basketGlow.setBlendMode(Phaser.BlendModes.ADD).setDepth(9);
        this.tweens.add({
            targets: this.basketGlow,
            scaleX: 1.3,
            scaleY: 1.3,
            alpha: 0.22,
            duration: 1100,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Rose gold ring
        this.basketRing = this.add.circle(400, 540, 38, 0xf0a080, 0)
            .setDepth(9);
        this.basketRing.setStrokeStyle(1, 0xf0a080, 0.4);
        this.tweens.add({
            targets: this.basketRing,
            scaleX: 1.5,
            scaleY: 1.5,
            alpha: 0,
            duration: 1400,
            repeat: -1,
            ease: 'Quad.easeOut'
        });

        // Second ring – amethyst, offset timing
        this.basketRing2 = this.add.circle(400, 540, 28, 0xc77dff, 0)
            .setDepth(9);
        this.basketRing2.setStrokeStyle(0.5, 0xc77dff, 0.5);
        this.tweens.add({
            targets: this.basketRing2,
            scaleX: 1.7,
            scaleY: 1.7,
            alpha: 0,
            duration: 1400,
            repeat: -1,
            delay: 700,
            ease: 'Quad.easeOut'
        });
    }

    // ─────────────────────────────────────────────
    // SPAWN
    // ─────────────────────────────────────────────
    spawnStar() {
        if (this.gameOver) return;

        const isRed = Math.random() < 0.15 + (this.score / 5000);
        const texture = isRed ? 'star_red' : 'star_gold';
        const x = Phaser.Math.Between(40, 760);
        const star = this.stars.create(x, -30, texture);

        star.setScale(isRed ? 0.65 : 0.78);
        star.setVelocityY(this.starSpeed);
        star.setData('isRed', isRed);
        star.setData('rotationSpeed', Phaser.Math.FloatBetween(-0.022, 0.022));

        // Trail
        const trail = this.add.particles(0, 0, texture, {
            speed: { min: 4, max: 16 },
            scale: { start: 0.1, end: 0 },
            alpha: { start: 0.5, end: 0 },
            lifespan: isRed ? 220 : 310,
            frequency: isRed ? 40 : 65,
            tint: isRed ? [0xcc0022, 0xff2244] : [TA_PALETTE.roseGold, TA_PALETTE.lavender],
            blendMode: 'ADD'
        }).setDepth(9);
        trail.startFollow(star);
        star.setData('trail', trail);

        if (isRed) {
            star.setScale(0.58);
            // Wobble
            this.tweens.add({
                targets: star,
                x: star.x + Phaser.Math.Between(-4, 4),
                duration: 90,
                yoyo: true,
                repeat: -1
            });
        }

        this.createSpawnRunes(star.x, star.y, isRed);
    }

    destroyStarTrail(star) {
        const trail = star.getData('trail');
        if (trail) trail.destroy();
    }

    // ─────────────────────────────────────────────
    // COLLECT
    // ─────────────────────────────────────────────
    collectStar(basket, star) {
        if (this.gameOver) return;

        const isRed = star.getData('isRed');
        this.destroyStarTrail(star);

        if (isRed) {
            this.gameOver = true;
            this.bgMusic.stop();
            try { this.sound.add('gameoverSound').play(); } catch (e) {}

            this.createVoidExplosion(star.x, star.y);
            flashScreen(this, TA_PALETTE.danger, 0.3, 250);
            star.destroy();

            this.time.delayedCall(850, () => {
                this.cameras.main.fadeOut(520, 5, 2, 12);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('TA_sceneGameOver', {
                        score: this.score,
                        isNewHighScore: this.score > 0 && this.score >= this.highScore
                    });
                });
            });
        } else {
            const bonus = Math.floor(this.combo / 5) + 1;
            this.score += 10 * bonus;
            this.combo += 1;
            this._caught += 1;

            try { this.sound.add('catchSound').play(); } catch (e) {}

            // Score update
            this.scoreValue.setText(`${this.score}`);
            this.tweens.add({
                targets: this.scoreValue,
                scaleX: 1.22,
                scaleY: 1.22,
                duration: 110,
                yoyo: true,
                ease: 'Back.easeOut'
            });

            this.caughtValue.setText(`${this._caught}`);
            this.bonusPill.setText(`×${bonus}`);

            // Combo update
            this.comboValue.setText(`×${this.combo}`);
            const comboColor = this.combo >= 15 ? '#c77dff' :
                this.combo >= 8 ? '#f0a080' :
                '#00f5d4';
            const comboLabel = this.combo >= 20 ? '✦ CELESTIAL' :
                this.combo >= 15 ? '◆ TRANSCEND' :
                this.combo >= 8 ? '◇ ASCEND' :
                this.combo >= 3 ? '— RISING' :
                '—';
            this.comboValue.setColor(comboColor);
            this.comboLabel.setText(comboLabel);
            this.tweens.add({
                targets: this.comboValue,
                scaleX: 1.28,
                scaleY: 1.28,
                duration: 160,
                yoyo: true,
                ease: 'Back.easeOut'
            });

            if (this.combo > 0 && this.combo % 5 === 0) {
                flashScreen(this, TA_PALETTE.amethyst, 0.08, 200);
            }

            // High score
            if (this.score > this.highScore) {
                this.highScore = this.score;
                localStorage.setItem('TA_highScore', this.highScore);
                this.highScoreValue.setText(`${this.highScore}`);
                this.tweens.add({
                    targets: this.highScoreValue,
                    scaleX: 1.35,
                    scaleY: 1.35,
                    duration: 260,
                    yoyo: true,
                    ease: 'Back.easeOut'
                });
            }

            const ratio = Math.min(1, (this.starSpeed - 200) / (this._maxSpeed - 200));
            this.diffBar.update(ratio);

            this.createCrystalBurst(star.x, star.y);
            this.createFloatingText(star.x, star.y, `+${10 * bonus}`, comboColor);

            star.destroy();
            this.increaseDifficulty();
        }
    }

    createSpawnRunes(x, y, isRed) {
        const sym = isRed ? '✦' : '◆';
        const color = isRed ? '#cc0022' : '#f0a080';
        for (let i = 0; i < 3; i++) {
            const r = this.add.text(
                x + Phaser.Math.Between(-20, 20),
                y + Phaser.Math.Between(-10, 10),
                sym, { fontSize: '10px', fill: color }
            ).setOrigin(0.5).setDepth(11).setAlpha(0.7);
            this.tweens.add({
                targets: r,
                y: r.y - 25,
                alpha: 0,
                duration: 380,
                delay: i * 60,
                onComplete: () => r.destroy()
            });
        }
    }

    createCrystalBurst(x, y) {
        // Particles
        const particles = this.add.particles(x, y, 'star_gold', {
            speed: { min: 70, max: 240 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.55, end: 0 },
            lifespan: 700,
            quantity: 18,
            tint: [TA_PALETTE.roseGold, TA_PALETTE.lavender, TA_PALETTE.crystal, 0xffffff],
            gravityY: 100,
            blendMode: 'ADD'
        });
        this.time.delayedCall(700, () => particles.destroy());

        // Expanding hexagon burst
        hexBurst(this, x, y);

        // Ring
        const ring = this.add.circle(x, y, 6, TA_PALETTE.roseGold, 0.6).setDepth(7);
        this.tweens.add({
            targets: ring,
            scaleX: 6,
            scaleY: 6,
            alpha: 0,
            duration: 420,
            ease: 'Quad.easeOut',
            onComplete: () => ring.destroy()
        });
    }

    createVoidExplosion(x, y) {
        const particles = this.add.particles(x, y, 'star_red', {
            speed: { min: 130, max: 400 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.9, end: 0 },
            lifespan: 900,
            quantity: 45,
            tint: [0xcc0022, 0xff4466, 0xff8800, 0x9b0030],
            gravityY: 160,
            blendMode: 'ADD'
        });
        this.cameras.main.shake(280, 0.013);
        this.time.delayedCall(900, () => particles.destroy());

        const circle = this.add.circle(x, y, 10, TA_PALETTE.danger, 0.65);
        this.tweens.add({
            targets: circle,
            scaleX: 7,
            scaleY: 7,
            alpha: 0,
            duration: 580,
            ease: 'Quad.easeOut',
            onComplete: () => circle.destroy()
        });
    }

    createFloatingText(x, y, text, color = '#f0a080') {
        const floating = this.add.text(x, y - 18, text, {
            fontSize: '28px',
            fill: color,
            fontFamily: '"Georgia", serif',
            fontStyle: 'bold',
            letterSpacing: 2,
            stroke: '#020008',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(20);

        this.tweens.add({
            targets: floating,
            y: y - 85,
            alpha: 0,
            scaleX: 1.4,
            scaleY: 1.4,
            duration: 900,
            ease: 'Power2.easeOut',
            onComplete: () => floating.destroy()
        });
    }

    increaseDifficulty() {
        this.starSpeed = Math.min(this._maxSpeed, this.starSpeed + 8);
        const newInterval = Math.max(this._minInterval, this.spawnInterval - 15);
        this.spawnInterval = newInterval;
        this.spawnTimer.delay = this.spawnInterval;
    }

    update() {
        if (this.gameOver) return;

        if (this.cursors.left.isDown) this.basket.x -= 6;
        if (this.cursors.right.isDown) this.basket.x += 6;

        this.basket.x = Phaser.Math.Clamp(this.basket.x, 40, 760);

        this.basketShadow.x = this.basket.x;
        this.basketGlow.x = this.basket.x;
        this.basketRing.x = this.basket.x;
        this.basketRing2.x = this.basket.x;

        this.stars.children.each((star) => {
            star.rotation += star.getData('rotationSpeed') || 0;
            if (star.y > 650) {
                this.destroyStarTrail(star);
                star.destroy();
                this.combo = 0;
                this.comboValue.setText('×1');
                this.comboValue.setColor('#00f5d4');
                this.comboLabel.setText('—');
            }
        });
    }
}