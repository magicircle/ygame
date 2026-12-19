/**
 * game.js
 * 원본 v8_1과 100% 동일한 게임 루프, 고해상도 렌더링, 물방울 사운드, 5초 타이머 및 UI 총괄
 */

class EvolutionGame {
    constructor() {
        this.currentThemeKey = localStorage.getItem('selected_game_theme') || 'evolution';
        this.theme = window.GAME_THEMES[this.currentThemeKey] || GAME_THEME;
        this.canvas = document.getElementById('gameCanvas');

        this.ctx = this.canvas.getContext('2d');
        this.container = document.getElementById('canvas-container');

        // 원본 캔버스 해상도 (400 x 640)
        this.width = 400;
        this.height = 640;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.deadLineY = 95;

        // UI 요소 연결
        this.scoreEl = document.getElementById('score');
        this.finalScoreEl = document.getElementById('final-score');
        this.startOverlay = document.getElementById('start-overlay');
        this.startBtn = document.getElementById('start-btn');
        this.gameOverOverlay = document.getElementById('game-over-overlay');
        this.restartBtn = document.getElementById('restart-btn');
        this.bannerEl = document.getElementById('watermelon-event-banner');

        this.nextCanvas = document.getElementById('next-fruit-canvas');
        this.nextCtx = this.nextCanvas.getContext('2d');

        this.timerToggleBtn = document.getElementById('timer-toggle-btn');
        this.timerToggleLabel = document.getElementById('timer-toggle-label');
        this.dropTimerTrack = document.getElementById('drop-timer-track');
        this.dropTimerBar = document.getElementById('drop-timer-bar');

        this.volumeIcon = document.getElementById('volume-icon');
        this.volumeSlider = document.getElementById('volume-slider');
        this.volumeControl = document.getElementById('volume-control');

        // 게임 상태 변수
        this.score = 0;
        this.isStarted = false;
        this.isGameOver = false;
        this.isDanger = false;

        this.currentLevel = 0;
        this.nextLevel = 0;
        this.dropX = this.width / 2;
        this.dropY = 48;
        this.canDrop = true;
        this.dropCooldown = 450;

        // 5초 자동 낙하 타이머
        this.DROP_LIMIT_MS = 5000;
        this.isTimerEnabled = localStorage.getItem(this.theme.timerStorageKey) !== 'false';
        this.dropElapsedMs = 0;

        // 사운드 설정
        this.audioCtx = null;
        this.volume = 0.7;
        this.isMuted = false;

        // 시각 이펙트
        this.particles = [];
        this.floatingTexts = [];
        this.shockwaves = [];
        this.goldenFlashAlpha = 0;
        this.bgBubbles = Array.from({ length: 28 }, () => ({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            r: 2.5 + Math.random() * 8.5,
            speed: 0.25 + Math.random() * 0.55,
            phase: Math.random() * Math.PI * 2
        }));

        // 물리 엔진 생성 (방금 완성한 physics.js 연결)
        this.physics = new EvolutionPhysics(this.width, this.height, this.deadLineY, this.theme, {
            isGameOver: () => this.isGameOver,
            onBounce: (level, speed) => this.playSound('bounce', level, speed),
            onMerge: (x, y, prevLevel, nextLevel, stage) => this.handleMerge(x, y, prevLevel, nextLevel, stage),
            onCompleteBonus: (x, y, level) => this.handleCompleteBonus(x, y, level),
            onGameOver: () => this.triggerGameOver()
        });

        this.applyThemeTexts();
        this.syncVolumeControlWidth();
        this.initEvolutionGuideBar();
        this.syncTimerToggleUI();
        this.bindEvents();

        this.currentLevel = this.getWeightedRandomLevel();
        this.nextLevel = this.getWeightedRandomLevel();
        this.updateNextPreview();

        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    // 테마 텍스트 적용
    applyThemeTexts() {
        document.title = this.theme.title;
        const evoLabel = document.getElementById('evolution-label');
        const finalLabel = document.getElementById('final-score-label');
        const bannerTitle = document.getElementById('event-banner-title');
        const bannerSub = document.getElementById('event-banner-sub');
        const guideEl = document.getElementById('evolution-guide');

        if (evoLabel) evoLabel.textContent = this.theme.scoreLabel;
        if (finalLabel) finalLabel.textContent = this.theme.finalScoreLabel;
        if (bannerTitle) bannerTitle.textContent = this.theme.bonusTitle;
        if (bannerSub) bannerSub.textContent = this.theme.bonusSub;
        if (guideEl) guideEl.title = this.theme.guideTitle;

        Object.keys(window.GAME_THEMES || {}).forEach(key => {
            document.body.classList.toggle(`theme-${key}`, this.currentThemeKey === key);
        });
    }


    // 버튼 클릭 시 테마 즉시 전환
    switchTheme(themeKey) {
        if (!window.GAME_THEMES[themeKey] || this.currentThemeKey === themeKey) return;
        this.currentThemeKey = themeKey;
        this.theme = window.GAME_THEMES[themeKey];
        localStorage.setItem('selected_game_theme', themeKey);

        // 물리 엔진에도 새 테마 데이터 연결
        this.physics.theme = this.theme;
        this.physics.reset();

        // 드롭다운 메뉴 활성화 표시 갱신
        document.querySelectorAll('.theme-menu-item').forEach(item => {
            item.classList.toggle('active', item.dataset.theme === themeKey);
        });

        // 게임 도중 테마를 바꿀 경우 점수와 오버레이 깔끔하게 초기화
        this.score = 0;
        this.scoreEl.textContent = '0';
        this.isGameOver = false;
        this.isDanger = false;
        this.canDrop = true;
        this.dropElapsedMs = 0;
        this.particles = [];
        this.floatingTexts = [];
        this.shockwaves = [];
        this.gameOverOverlay.classList.remove('active');
        this.bannerEl.classList.remove('show');

        this.applyThemeTexts();
        this.syncVolumeControlWidth();
        this.initEvolutionGuideBar();

        this.currentLevel = this.getWeightedRandomLevel();
        this.nextLevel = this.getWeightedRandomLevel();
        this.updateNextPreview();
    }

    // 점수판 글자 너비에 맞춰 볼륨 컨트롤 길이 자동 정렬
    syncVolumeControlWidth() {
        const evoLabel = document.getElementById('evolution-label');
        if (evoLabel && this.volumeControl) {
            const labelWidth = evoLabel.getBoundingClientRect().width;
            if (labelWidth > 0) {
                this.volumeControl.style.width = `${Math.round(labelWidth)}px`;
            }
        }
    }

    // 하단 10단계 진화 순서 가이드 바 생성 (고해상도 DPR 반영)
    initEvolutionGuideBar() {
        const guideEl = document.getElementById('evolution-guide');
        if (!guideEl) return;
        guideEl.innerHTML = '';
        this.guideItems = [];
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.theme.stages.forEach((stage, idx) => {
            const item = document.createElement('div');
            item.className = 'evo-item';
            item.title = `${idx + 1}단계: ${stage.name} (+${stage.score})`;

            const miniCanvas = document.createElement('canvas');
            miniCanvas.width = 28 * dpr;
            miniCanvas.height = 28 * dpr;
            miniCanvas.style.width = '28px';
            miniCanvas.style.height = '28px';
            const mCtx = miniCanvas.getContext('2d');
            mCtx.scale(dpr, dpr);

            this.drawStaticBubble(mCtx, 14, 14, 11.5, stage, idx, 0);
            this.guideItems.push({ ctx: mCtx, stage, level: idx });

            item.appendChild(miniCanvas);
            guideEl.appendChild(item);

            if (idx < this.theme.stages.length - 1) {
                const arrow = document.createElement('span');
                arrow.className = 'evo-arrow';
                arrow.textContent = '▶';
                guideEl.appendChild(arrow);
            }
        });
    }

    // 우측 상단 다음 생명체 미리보기 갱신 (64x64 고해상도 DPR)
    updateNextPreview() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.nextCanvas.width = 64 * dpr;
        this.nextCanvas.height = 64 * dpr;
        const c = this.nextCtx;
        c.save();
        c.scale(dpr, dpr);
        c.clearRect(0, 0, 64, 64);

        const stage = this.theme.stages[this.nextLevel];
        const previewRadius = Math.min(23, stage.radius * 0.88);
        this.drawStaticBubble(c, 32, 32, previewRadius, stage, this.nextLevel, performance.now() * 0.001);
        c.restore();
    }

    // 마우스, 터치 및 버튼 이벤트 바인딩
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());

        const getCanvasX = (clientX) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.width / rect.width;
            const x = (clientX - rect.left) * scaleX;
            const r = this.theme.stages[this.currentLevel].radius;
            return Math.max(r + 6, Math.min(this.width - r - 6, x));
        };

        this.canvas.addEventListener('mousemove', (e) => {
            if (!this.isStarted || this.isGameOver) return;
            this.dropX = getCanvasX(e.clientX);
        });

        this.canvas.addEventListener('mousedown', (e) => {
            if (!this.isStarted || this.isGameOver) return;
            this.dropX = getCanvasX(e.clientX);
            this.dropCurrentCreature();
        });

        this.canvas.addEventListener('touchstart', (e) => {
            if (!this.isStarted || this.isGameOver) return;
            e.preventDefault();
            if (e.touches.length > 0) this.dropX = getCanvasX(e.touches[0].clientX);
        }, { passive: false });

        this.canvas.addEventListener('touchmove', (e) => {
            if (!this.isStarted || this.isGameOver) return;
            e.preventDefault();
            if (e.touches.length > 0) this.dropX = getCanvasX(e.touches[0].clientX);
        }, { passive: false });

        this.canvas.addEventListener('touchend', (e) => {
            if (!this.isStarted || this.isGameOver) return;
            e.preventDefault();
            if (e.changedTouches && e.changedTouches.length > 0) {
                this.dropX = getCanvasX(e.changedTouches[0].clientX);
            }
            this.dropCurrentCreature();
        }, { passive: false });

        this.timerToggleBtn.addEventListener('click', () => {
            this.isTimerEnabled = !this.isTimerEnabled;
            localStorage.setItem(this.theme.timerStorageKey, String(this.isTimerEnabled));
            this.dropElapsedMs = 0;
            this.syncTimerToggleUI();
        });

        this.volumeSlider.addEventListener('input', (e) => {
            this.volume = parseFloat(e.target.value);
            if (this.volume > 0 && this.isMuted) this.isMuted = false;
            this.updateVolumeIcon();
        });

        this.volumeIcon.addEventListener('click', () => {
            this.isMuted = !this.isMuted;
            this.updateVolumeIcon();
        });

        // 상단 테마 드롭다운 자동 생성 및 열기/닫기 이벤트
        const dropBtn = document.getElementById('theme-dropdown-btn');
        const dropMenu = document.getElementById('theme-dropdown-menu');

        if (dropBtn && dropMenu && window.GAME_THEMES) {
            dropMenu.innerHTML = '';
            Object.entries(window.GAME_THEMES).forEach(([key, themeData]) => {
                const item = document.createElement('button');
                item.type = 'button';
                item.className = 'theme-menu-item' + (key === this.currentThemeKey ? ' active' : '');
                item.dataset.theme = key;
                item.textContent = themeData.menuLabel || themeData.title;
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropMenu.classList.remove('open');
                    this.switchTheme(key);
                });
                dropMenu.appendChild(item);
            });

            dropBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                dropMenu.classList.toggle('open');
            });

            // 바깥 화면 클릭 시 메뉴 닫기
            document.addEventListener('click', () => {
                dropMenu.classList.remove('open');
            });
        }
    }


    getWeightedRandomLevel() {
        const droppable = this.theme.stages.filter(s => s.weight > 0);
        const totalWeight = droppable.reduce((sum, s) => sum + s.weight, 0);
        let rand = Math.random() * totalWeight;
        for (const stage of droppable) {
            if (rand < stage.weight) return stage.level;
            rand -= stage.weight;
        }
        return 0;
    }

    startGame() {
        this.initAudio();
        this.isStarted = true;
        this.startOverlay.classList.add('hidden');
        this.dropElapsedMs = 0;
        this.physics.start();
        this.playSound('start');
    }

    restartGame() {
        this.physics.reset();
        this.score = 0;
        this.scoreEl.textContent = '0';
        this.isGameOver = false;
        this.isDanger = false;
        this.canDrop = true;
        this.dropElapsedMs = 0;
        this.particles = [];
        this.floatingTexts = [];
        this.shockwaves = [];
        this.goldenFlashAlpha = 0;

        this.gameOverOverlay.classList.remove('active');
        this.bannerEl.classList.remove('show');

        this.currentLevel = this.getWeightedRandomLevel();
        this.nextLevel = this.getWeightedRandomLevel();
        this.dropX = this.width / 2;
        this.updateNextPreview();
        this.physics.start();
        this.playSound('start');
    }

    dropCurrentCreature() {
        if (!this.canDrop || !this.isStarted || this.isGameOver) return;

        this.canDrop = false;
        this.dropElapsedMs = 0;
        const st = this.theme.stages[this.currentLevel];
        const spawnY = Math.max(45, Math.min(this.deadLineY - 5, st.radius * 0.55 + 25));
        this.physics.spawnCreature(this.dropX, spawnY, this.currentLevel);
        this.playSound('drop', this.currentLevel);

        setTimeout(() => {
            if (this.isGameOver) return;
            this.currentLevel = this.nextLevel;
            this.nextLevel = this.getWeightedRandomLevel();
            const r = this.theme.stages[this.currentLevel].radius;
            this.dropX = Math.max(r + 6, Math.min(this.width - r - 6, this.dropX));
            this.updateNextPreview();
            this.canDrop = true;
            this.dropElapsedMs = 0;
        }, this.dropCooldown);
    }

    syncTimerToggleUI() {
        if (this.isTimerEnabled) {
            this.timerToggleBtn.classList.remove('off');
            this.timerToggleBtn.setAttribute('aria-pressed', 'true');
            this.timerToggleLabel.textContent = '5초 ON';
            if (this.dropTimerTrack) this.dropTimerTrack.classList.remove('disabled');
        } else {
            this.timerToggleBtn.classList.add('off');
            this.timerToggleBtn.setAttribute('aria-pressed', 'false');
            this.timerToggleLabel.textContent = '5초 OFF';
            if (this.dropTimerTrack) this.dropTimerTrack.classList.add('disabled');
            this.dropTimerBar.style.transform = 'scaleX(1)';
            this.dropTimerBar.className = 'drop-timer-bar';
        }
    }

    updateDropTimer(dtMs) {
        if (!this.isStarted || this.isGameOver || !this.canDrop || !this.isTimerEnabled) {
            if (!this.isTimerEnabled) this.dropTimerBar.style.transform = 'scaleX(1)';
            return;
        }

        this.dropElapsedMs += dtMs;
        const remainRatio = Math.max(0, 1 - this.dropElapsedMs / this.DROP_LIMIT_MS);
        this.dropTimerBar.style.transform = `scaleX(${remainRatio})`;

        if (remainRatio <= 0.25) {
            this.dropTimerBar.className = 'drop-timer-bar danger';
        } else if (remainRatio <= 0.5) {
            this.dropTimerBar.className = 'drop-timer-bar warning';
        } else {
            this.dropTimerBar.className = 'drop-timer-bar';
        }

        if (this.dropElapsedMs >= this.DROP_LIMIT_MS) {
            this.dropCurrentCreature();
        }
    }

    handleMerge(x, y, prevLevel, nextLevel, stage) {
        this.score += stage.score;
        this.scoreEl.textContent = this.score.toLocaleString();

        this.playSound('merge', nextLevel);
        this.spawnParticles(x, y, stage.rgb, 14);
        this.shockwaves.push({ x, y, r: stage.radius * 0.4, maxR: stage.radius * 2.3, alpha: 0.85, rgb: stage.rgb });
        this.floatingTexts.push({ x, y: y - 10, text: `+${stage.score}`, alpha: 1.0, vy: -1.3, isBonus: false });

        if (nextLevel >= 6) {
            this.triggerShake();
        }
    }

    handleCompleteBonus(x, y, level) {
        const bonus = this.theme.bonusScore;
        this.score += bonus;
        this.scoreEl.textContent = this.score.toLocaleString();
        this.goldenFlashAlpha = 0.55;

        this.playSound('complete');
        this.spawnParticles(x, y, '253, 224, 71', 38);
        this.shockwaves.push({ x, y, r: 20, maxR: 220, alpha: 1.0, rgb: '253, 224, 71' });
        this.floatingTexts.push({ x, y: y - 15, text: `+${bonus.toLocaleString()} BONUS!`, alpha: 1.0, vy: -1.1, isBonus: true });

        this.triggerShake();
        this.bannerEl.classList.remove('show');
        void this.bannerEl.offsetWidth;
        this.bannerEl.classList.add('show');
        clearTimeout(this.bannerTimer);
        this.bannerTimer = setTimeout(() => {
            this.bannerEl.classList.remove('show');
        }, 3200);
    }

    triggerShake() {
        this.container.classList.remove('shake-effect');
        void this.container.offsetWidth;
        this.container.classList.add('shake-effect');
    }

    triggerGameOver() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        this.finalScoreEl.textContent = this.score.toLocaleString();
        this.gameOverOverlay.classList.add('active');
        this.playSound('gameover');
    }
    spawnParticles(x, y, rgb, count) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
            const speed = 1.8 + Math.random() * 4.2;
            this.particles.push({
                x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.8,
                r: 2.5 + Math.random() * 4.5, rgb, alpha: 1.0
            });
        }
    }

    drawSoftBalloon(c, body, stage, t) {
        const N = this.physics.MEMBRANE_NODES;
        const baseR = body.circleRadius;
        const pts = [];

        for (let k = 0; k < N; k++) {
            const worldAng = this.physics.MEMBRANE_ANGLES[k] + body.angle;
            const r = Math.max(6, baseR + body.radialDisp[k]);
            pts.push({
                x: body.position.x + Math.cos(worldAng) * r,
                y: body.position.y + Math.sin(worldAng) * r
            });
        }

        c.save();
        c.beginPath();
        c.moveTo((pts[N - 1].x + pts[0].x) * 0.5, (pts[N - 1].y + pts[0].y) * 0.5);
        for (let k = 0; k < N; k++) {
            const next = pts[(k + 1) % N];
            c.quadraticCurveTo(pts[k].x, pts[k].y, (pts[k].x + next.x) * 0.5, (pts[k].y + next.y) * 0.5);
        }
        c.closePath();

        const grad = c.createRadialGradient(
            body.position.x - baseR * 0.3, body.position.y - baseR * 0.3, baseR * 0.08,
            body.position.x, body.position.y, baseR * 1.05
        );
        grad.addColorStop(0, `rgba(${stage.rgb}, 0.16)`);
        grad.addColorStop(0.62, `rgba(${stage.rgb}, 0.28)`);
        grad.addColorStop(1, `rgba(${stage.rgb}, 0.54)`);
        c.fillStyle = grad;
        c.fill();
        c.lineWidth = 2.0;
        c.strokeStyle = stage.stroke;
        c.stroke();

        c.save();
        c.translate(body.position.x + (body.innerOffsetX || 0), body.position.y + (body.innerOffsetY || 0));
        c.rotate(body.angle * (body.fruitLevel >= 5 ? 0.35 : 0.85));
        const drawer = this.theme.stageDrawers[body.fruitLevel];
        if (drawer) drawer(c, 0, 0, baseR * 2.05, t);
        c.restore();

        const topSquash = (body.radialDisp ? body.radialDisp[27] : 0) * 0.45;
        c.beginPath();
        c.ellipse(body.position.x - baseR * 0.32, body.position.y - baseR * 0.36 - topSquash, baseR * 0.28, baseR * 0.14, -Math.PI / 4, 0, Math.PI * 2);
        c.fillStyle = 'rgba(255, 255, 255, 0.55)';
        c.fill();
        c.restore();
    }

    drawStaticBubble(c, x, y, r, stage, level, t) {
        c.save();
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        const grad = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.08, x, y, r);
        grad.addColorStop(0, `rgba(${stage.rgb}, 0.18)`);
        grad.addColorStop(0.65, `rgba(${stage.rgb}, 0.32)`);
        grad.addColorStop(1, `rgba(${stage.rgb}, 0.56)`);
        c.fillStyle = grad;
        c.fill();
        c.lineWidth = 1.6;
        c.strokeStyle = stage.stroke;
        c.stroke();

        const drawer = this.theme.stageDrawers[level];
        if (drawer) drawer(c, x, y, r * 2.05, t);

        c.beginPath();
        c.ellipse(x - r * 0.32, y - r * 0.35, r * 0.26, r * 0.12, -Math.PI / 4, 0, Math.PI * 2);
        c.fillStyle = 'rgba(255, 255, 255, 0.55)';
        c.fill();
        c.restore();
    }

    loop(now) {
        const dtMs = Math.min(now - this.lastTime, 32);
        this.lastTime = now;
        const t = now * 0.001;

        if (this.isStarted) {
            this.updateDropTimer(dtMs);
            if (!this.isGameOver && this.physics.checkGameOver()) {
                this.triggerGameOver();
            }
        }

        this.render(t);
        requestAnimationFrame((nextNow) => this.loop(nextNow));
    }

    render(t) {
        const c = this.ctx;
        c.clearRect(0, 0, this.width, this.height);

        // 원시 바다 대각선 빛줄기 (원본 동일)
        c.save();
        const rayGrad = c.createLinearGradient(0, 0, this.width * 0.75, this.height * 0.85);
        rayGrad.addColorStop(0, 'rgba(186, 230, 253, 0.11)');
        rayGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        c.fillStyle = rayGrad;
        c.beginPath();
        c.moveTo(40, 0);
        c.lineTo(185, 0);
        c.lineTo(350, this.height * 0.85);
        c.lineTo(110, this.height * 0.85);
        c.closePath();
        c.fill();
        c.restore();

        // 28개 기포
        for (const b of this.bgBubbles) {
            b.y -= b.speed;
            if (b.y + b.r < 0) { b.y = this.height + b.r; b.x = Math.random() * this.width; }
            c.beginPath();
            c.arc(b.x + Math.sin(t * 1.6 + b.phase) * 2.5, b.y, b.r, 0, Math.PI * 2);
            c.fillStyle = 'rgba(255, 255, 255, 0.06)';
            c.fill();
        }

        // 위험선
        const bodies = this.physics.getCreatureBodies();
        const dangerNow = bodies.some(b => (Date.now() - b.spawnTime > 1500) && (b.position.y - b.circleRadius < this.deadLineY + 25));
        c.save();
        c.beginPath();
        c.setLineDash([6, 6]);
        c.moveTo(0, this.deadLineY);
        c.lineTo(this.width, this.deadLineY);
        c.lineWidth = dangerNow ? 2.4 : 1.5;
        c.strokeStyle = dangerNow ? 'rgba(248, 113, 113, 0.95)' : 'rgba(255, 255, 255, 0.28)';
        c.stroke();
        c.restore();

        // 대기 생명체 (점선 없음)
        if (this.isStarted && this.canDrop && !this.isGameOver) {
            const stage = this.theme.stages[this.currentLevel];
            const previewY = Math.max(45, Math.min(this.deadLineY - 5, stage.radius * 0.55 + 25));
            this.drawStaticBubble(c, this.dropX, previewY, stage.radius, stage, this.currentLevel, t);
        }

        // 모든 말랑말랑 생명체 그리기
        for (let i = 0; i < bodies.length; i++) {
            this.drawSoftBalloon(c, bodies[i], this.theme.stages[bodies[i].fruitLevel], t);
        }

        // 충격파, 파티클, 떠오르는 점수
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const sw = this.shockwaves[i];
            sw.r += (sw.maxR - sw.r) * 0.14; sw.alpha -= 0.035;
            if (sw.alpha <= 0) { this.shockwaves.splice(i, 1); continue; }
            c.beginPath(); c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
            c.strokeStyle = `rgba(${sw.rgb}, ${sw.alpha})`; c.lineWidth = 3; c.stroke();
        }
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.alpha -= 0.028;
            if (p.alpha <= 0) { this.particles.splice(i, 1); continue; }
            c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            c.fillStyle = `rgba(${p.rgb}, ${p.alpha})`; c.fill();
        }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy; ft.alpha -= 0.022;
            if (ft.alpha <= 0) { this.floatingTexts.splice(i, 1); continue; }
            c.save(); c.globalAlpha = Math.max(0, ft.alpha);
            c.font = ft.isBonus ? '900 18px sans-serif' : '800 15px sans-serif';
            c.textAlign = 'center'; c.fillStyle = ft.isBonus ? '#fde047' : '#ffffff';
            c.fillText(ft.text, ft.x, ft.y); c.restore();
        }

        // 10단계 완성 황금 섬광
        if (this.goldenFlashAlpha > 0) {
            c.fillStyle = `rgba(253, 224, 71, ${this.goldenFlashAlpha})`;
            c.fillRect(0, 0, this.width, this.height);
            this.goldenFlashAlpha = Math.max(0, this.goldenFlashAlpha - 0.02);
        }

        // 하단 진화 가이드 바 10개 아이콘 실시간 애니메이션
        if (this.guideItems) {
            for (let i = 0; i < this.guideItems.length; i++) {
                const g = this.guideItems[i];
                g.ctx.clearRect(0, 0, 28, 28);
                this.drawStaticBubble(g.ctx, 14, 14, 11.5, g.stage, g.level, t);
            }
        }
    }


    initAudio() {
        if (!this.audioCtx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.audioCtx = new AudioCtx();
        }
        if (this.audioCtx && this.audioCtx.state === 'suspended') this.audioCtx.resume();
    }

    updateVolumeIcon() {
        this.volumeIcon.textContent = (this.isMuted || this.volume === 0) ? '🔇' : (this.volume < 0.4 ? '🔉' : '🔊');
    }
    playSound(type, level = 0, speed = 2) {
        if (this.isMuted || this.volume <= 0 || !this.audioCtx) return;
        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        if (type === 'drop') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(420, now);
            osc.frequency.exponentialRampToValueAtTime(210, now + 0.09);
            gain.gain.setValueAtTime(this.volume * 0.22, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
            osc.start(now);
            osc.stop(now + 0.09);
        } else if (type === 'bounce') {
            const vol = Math.min(0.16, (speed / 14) * this.volume * 0.16);
            if (vol < 0.01) return;
            const baseFreq = Math.max(140, 520 - level * 45);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(baseFreq, now);
            osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, now + 0.07);
            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
            osc.start(now);
            osc.stop(now + 0.07);
        } else if (type === 'merge') {
            const variants = [740, 620, 860];
            const base = variants[Math.floor(Math.random() * 3)] + level * 28;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(base * 0.72, now);
            osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.15);
            gain.gain.setValueAtTime(this.volume * 0.32, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.start(now);
            osc.stop(now + 0.18);

            // 2차 동굴 물방울 에코 잔향
            const echo = this.audioCtx.createOscillator();
            const echoGain = this.audioCtx.createGain();
            echo.connect(echoGain);
            echoGain.connect(this.audioCtx.destination);
            echo.type = 'sine';
            echo.frequency.setValueAtTime(base * 1.1, now + 0.085);
            echo.frequency.exponentialRampToValueAtTime(base * 1.85, now + 0.26);
            echoGain.gain.setValueAtTime(this.volume * 0.14, now + 0.085);
            echoGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            echo.start(now + 0.085);
            echo.stop(now + 0.28);
        } else if (type === 'complete') {
            const notes = [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((freq, idx) => {
                const o = this.audioCtx.createOscillator();
                const g = this.audioCtx.createGain();
                o.connect(g);
                g.connect(this.audioCtx.destination);
                o.type = 'triangle';
                o.frequency.setValueAtTime(freq, now + idx * 0.09);
                g.gain.setValueAtTime(this.volume * 0.3, now + idx * 0.09);
                g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.35);
                o.start(now + idx * 0.09);
                o.stop(now + idx * 0.09 + 0.35);
            });
        } else if (type === 'gameover') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(240, now);
            osc.frequency.linearRampToValueAtTime(95, now + 0.45);
            gain.gain.setValueAtTime(this.volume * 0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc.start(now);
            osc.stop(now + 0.45);
        } else if (type === 'start') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(660, now + 0.12);
            gain.gain.setValueAtTime(this.volume * 0.22, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.12);
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.game = new EvolutionGame();
});
