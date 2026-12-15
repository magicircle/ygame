  const canvas = document.getElementById('poolCanvas');
  const ctx = canvas.getContext('2d');
  const scopeCanvas = document.getElementById('scopeCanvas');
  const sCtx = scopeCanvas.getContext('2d');
  const elevCanvas = document.getElementById('elevCanvas');
  const eCtx = elevCanvas.getContext('2d');
  const tableStage = document.getElementById('tableStage');
  const topBar = document.getElementById('topBar');
  const controlDock = document.getElementById('controlDock');
  const spinPad = document.getElementById('spinPad');
  const elevBox = document.getElementById('elevBox');
  const undoShotBtn = document.getElementById('undoShotBtn');
  const replayBtn = document.getElementById('replayBtn');
  

  let clothIdx = 0;
  let gameMode = 'solo';
  let turn = 0, p1Score = 0, p2Score = 0, inningsLeft = 10, combo = 0, maxCombo = 0;
  let bestSoloScore = Number(localStorage.getItem('royalCaromBest') || 0);
  
  let p1Group = null, p2Group = null, ballInHand = false, isPlacingCue = false;
  let pottedThisShot = [], firstHitBall = null;
  let lastShotSnapshot = null, isReplaying = false, replayPostState = null;
  let isPortrait = false, scale = 0.65, isMoving = false, aiThinking = false, gameEnded = false;
  let lastDispW = 0, lastDispH = 0;
  let aimAngle = 0, spinX = 0, spinY = 0, elevationDeg = 0, shotPower = 0, isPulling = false;
  let hitRed1 = false, hitRed2 = false, hitOpponent = false;
    let cushionCount = 0, hitObj1 = false, hitObj2 = false, valid3Cushion = false;

  let balls = [];
  function saveShotSnapshot(powerRatio = 0.5) {
    lastShotSnapshot = {
      gameMode, turn, p1Score, p2Score, inningsLeft, combo, maxCombo,
      p1Group, p2Group, ballInHand, aimAngle, spinX, spinY, elevationDeg, powerRatio,
      balls: balls.map(b => ({ x: b.x, y: b.y, potted: b.potted, q: [...b.q] }))
    };
    undoShotBtn.disabled = false;
    replayBtn.disabled = false;
  }
  function restoreLastShot() {
    if (!lastShotSnapshot || lastShotSnapshot.gameMode !== gameMode) return;
    isMoving = false; isReplaying = false; replayPostState = null; aiThinking = false;
    isPulling = false; isAiming = false; isPlacingCue = false;
    updatePowerBar(0);
    turn = lastShotSnapshot.turn; p1Score = lastShotSnapshot.p1Score; p2Score = lastShotSnapshot.p2Score;
    inningsLeft = lastShotSnapshot.inningsLeft; combo = lastShotSnapshot.combo; maxCombo = lastShotSnapshot.maxCombo;
    p1Group = lastShotSnapshot.p1Group; p2Group = lastShotSnapshot.p2Group; ballInHand = lastShotSnapshot.ballInHand;
    gameEnded = false;
    document.getElementById('resultModal').style.display = 'none';
    aimAngle = lastShotSnapshot.aimAngle; spinX = lastShotSnapshot.spinX; spinY = lastShotSnapshot.spinY;
    setElevationDeg(lastShotSnapshot.elevationDeg);
    lastShotSnapshot.balls.forEach((snap, idx) => {
      if (balls[idx]) {
        balls[idx].x = snap.x; balls[idx].y = snap.y; balls[idx].potted = snap.potted;
        balls[idx].q = [...snap.q];
        balls[idx].vx = 0; balls[idx].vy = 0; balls[idx].wx = 0; balls[idx].wy = 0; balls[idx].wz = 0;
      }
    });
    updateAngleUI(); updateSpinUI(); updateScoreboardUI();
    undoShotBtn.disabled = true; replayBtn.disabled = true;
    showBanner('↩️ 직전 샷 위치로 복원되었습니다. 다시 치세요!', '#fde68a');
  }
  function startSlowReplay() {
    if (!lastShotSnapshot || isMoving || aiThinking || isReplaying || lastShotSnapshot.gameMode !== gameMode) return;
    replayPostState = {
      turn, p1Score, p2Score, inningsLeft, combo, maxCombo, p1Group, p2Group, ballInHand, gameEnded,
      modalDisplay: document.getElementById('resultModal').style.display,
      aimAngle, spinX, spinY, elevationDeg,
      balls: balls.map(b => ({ x: b.x, y: b.y, potted: b.potted, q: [...b.q] }))
    };
    document.getElementById('resultModal').style.display = 'none';
    isReplaying = true; replayBtn.disabled = true; undoShotBtn.disabled = true;
    turn = lastShotSnapshot.turn; p1Group = lastShotSnapshot.p1Group; p2Group = lastShotSnapshot.p2Group;
    ballInHand = false; isPlacingCue = false;
    aimAngle = lastShotSnapshot.aimAngle; spinX = lastShotSnapshot.spinX; spinY = lastShotSnapshot.spinY;
    setElevationDeg(lastShotSnapshot.elevationDeg);
    lastShotSnapshot.balls.forEach((snap, idx) => {
      if (balls[idx]) {
        balls[idx].x = snap.x; balls[idx].y = snap.y; balls[idx].potted = snap.potted;
        balls[idx].q = [...snap.q];
        balls[idx].vx = 0; balls[idx].vy = 0; balls[idx].wx = 0; balls[idx].wy = 0; balls[idx].wz = 0;
      }
    });
    updateAngleUI(); updateSpinUI();
    showBanner('🎬 1/10 배속 슬로우 모션 다시보기 재생 중...', '#38bdf8');
    shoot(lastShotSnapshot.powerRatio || 0.5, true);
  }
  function finishSlowReplay() {
    isReplaying = false;
    if (replayPostState) {
      turn = replayPostState.turn; p1Score = replayPostState.p1Score; p2Score = replayPostState.p2Score;
      inningsLeft = replayPostState.inningsLeft; combo = replayPostState.combo; maxCombo = replayPostState.maxCombo;
      p1Group = replayPostState.p1Group; p2Group = replayPostState.p2Group; ballInHand = replayPostState.ballInHand;
      gameEnded = replayPostState.gameEnded;
      document.getElementById('resultModal').style.display = replayPostState.modalDisplay;
      aimAngle = replayPostState.aimAngle; spinX = replayPostState.spinX; spinY = replayPostState.spinY;
      setElevationDeg(replayPostState.elevationDeg);
      replayPostState.balls.forEach((snap, idx) => {
        if (balls[idx]) {
          balls[idx].x = snap.x; balls[idx].y = snap.y; balls[idx].potted = snap.potted;
          balls[idx].q = [...snap.q];
          balls[idx].vx = 0; balls[idx].vy = 0; balls[idx].wx = 0; balls[idx].wy = 0; balls[idx].wz = 0;
        }
      });
      replayPostState = null;
    }
    updateAngleUI(); updateSpinUI(); updateScoreboardUI();
    replayBtn.disabled = false; undoShotBtn.disabled = false;
    showBanner('🎬 다시보기 종료', '#cbd5e1');
  }

  function showBanner(text, color = '#fef08a') {
    const b = document.getElementById('banner');
    b.textContent = text; b.style.color = color; b.style.borderColor = color;
    b.classList.add('show');
    clearTimeout(b._timer);
    b._timer = setTimeout(() => b.classList.remove('show'), 2000);
  }
  function resetBalls() {
    if (gameMode === 'pocket') {
      BALL_R = 12.6;
      const cueX = PLAY_X + PLAY_W * 0.25, cueY = PLAY_Y + PLAY_H * 0.5;
      balls = [{
        id: 'cue', num: 0, group: 'cue', potted: false,
        x: cueX, y: cueY, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, q: [1, 0, 0, 0],
        colorMain: '#f8fafc', colorLight: '#ffffff', colorDark: '#94a3b8', hasDot: true
      }];
      const rackOrder = [1, 9, 2, 3, 8, 10, 11, 4, 12, 5, 6, 13, 7, 14, 15];
      const apexX = PLAY_X + PLAY_W * 0.73, apexY = PLAY_Y + PLAY_H * 0.5;
      const rowDx = BALL_R * 2 * Math.cos(Math.PI / 6) + 0.4;
      const colDy = BALL_R * 2 + 0.4;
      let idx = 0;
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col <= row; col++) {
          const num = rackOrder[idx++];
          const c = POOL_BALL_COLORS[num];
          const grp = num === 8 ? 'eight' : (num < 8 ? 'solid' : 'stripe');
          balls.push({
            id: `b${num}`, num, group: grp, potted: false,
            x: apexX + row * rowDx, y: apexY + (col - row * 0.5) * colDy,
            vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, q: [1, 0, 0, 0],
            colorMain: c.main, colorLight: c.light, colorDark: c.dark, hasDot: false
          });
        }
      }
      aimAngle = 0;
    } else {
      BALL_R = 14.5;
      balls = [
        { id: 'white', num: 0, potted: false, x: PLAY_X + PLAY_W * 0.25, y: PLAY_Y + PLAY_H * 0.625, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, q: [1, 0, 0, 0], colorMain: '#f8fafc', colorLight: '#ffffff', colorDark: '#94a3b8', hasDot: true },
        { id: 'yellow', num: 0, potted: false, x: PLAY_X + PLAY_W * 0.875, y: PLAY_Y + PLAY_H * 0.5, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, q: [1, 0, 0, 0], colorMain: '#facc15', colorLight: '#fef08a', colorDark: '#a16207', hasDot: true },
        { id: 'red1', num: 0, potted: false, x: PLAY_X + PLAY_W * 0.25, y: PLAY_Y + PLAY_H * 0.5, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, q: [1, 0, 0, 0], colorMain: '#dc2626', colorLight: '#fca5a5', colorDark: '#7f1d1d', hasDot: false },
        { id: 'red2', num: 0, potted: false, x: PLAY_X + PLAY_W * 0.75, y: PLAY_Y + PLAY_H * 0.5, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, q: [1, 0, 0, 0], colorMain: '#dc2626', colorLight: '#fca5a5', colorDark: '#7f1d1d', hasDot: false }
      ];

      if (gameMode === '3cushion') {
        balls.pop();
        balls[0].x = PLAY_X + PLAY_W * 0.25; balls[0].y = PLAY_Y + PLAY_H * 0.625;
        balls[1].x = PLAY_X + PLAY_W * 0.25; balls[1].y = PLAY_Y + PLAY_H * 0.5;
        balls[2].x = PLAY_X + PLAY_W * 0.75; balls[2].y = PLAY_Y + PLAY_H * 0.5;
        aimAngle = Math.atan2(balls[2].y - balls[0].y, balls[2].x - balls[0].x);
      } else {
        aimAngle = Math.atan2(balls[3].y - balls[0].y, balls[3].x - balls[0].x);
      }
    }

      
    updateAngleUI();
  }
  function startNewMatch() {
    p1Score = 0; p2Score = 0; inningsLeft = 10; combo = 0; maxCombo = 0; turn = 0;
    p1Group = null; p2Group = null; ballInHand = false; isPlacingCue = false;
    isMoving = false; isReplaying = false; replayPostState = null; aiThinking = false; gameEnded = false;
    lastShotSnapshot = null; undoShotBtn.disabled = true; replayBtn.disabled = true;
    document.getElementById('resultModal').style.display = 'none';
    resetBalls(); updateScoreboardUI();
    if (gameMode === 'solo') showBanner('1인 10이닝 챌린지 시작!');
    else if (gameMode === 'ai') showBanner('4구 AI 1:1 대결! 먼저 100점 달성 시 승리');
    else if (gameMode === '3cushion') showBanner('3쿠션 대결! 먼저 10점 달성 시 승리');
    else showBanner('포켓볼 8볼 대결! 브레이크 샷을 치세요');
  }
  function getGroupText(grp) {
    if (grp === 'solid') return '단색(1~7)';
    if (grp === 'stripe') return '띠(9~15)';
    return '오픈';
  }
  function countRemainingGroup(grp) {
    return balls.filter(b => !b.potted && b.group === grp).length;
  }
  function updateScoreboardUI() {
    const p1Pill = document.getElementById('p1Pill'), p2Pill = document.getElementById('p2Pill');
    const p2Dot = document.getElementById('p2Dot'), p2Label = document.getElementById('p2Label'), p2Val = document.getElementById('p2Val');
    const comboIcon = document.getElementById('comboIcon'), comboVal = document.getElementById('comboVal');
    if (gameMode === 'solo') {
      document.getElementById('p1Name').textContent = '나';
      document.getElementById('p1Score').textContent = p1Score;
      p2Dot.style.display = 'none'; p2Label.textContent = '이닝'; p2Val.textContent = inningsLeft;
      comboIcon.textContent = '🔥'; comboVal.textContent = combo;
      p1Pill.classList.add('active-turn'); p2Pill.classList.remove('active-turn');
    } else if (gameMode === 'ai' || gameMode === '3cushion') {
      document.getElementById('p1Name').textContent = '나';
      document.getElementById('p1Score').textContent = p1Score;
      p2Dot.style.display = 'inline-block'; p2Label.textContent = 'AI'; p2Val.textContent = p2Score;
      comboIcon.textContent = '🔥'; comboVal.textContent = combo;
      p1Pill.classList.toggle('active-turn', turn === 0); p2Pill.classList.toggle('active-turn', turn === 1);
    } else {
      const p1Rem = p1Group ? `${countRemainingGroup(p1Group)}구` : '오픈';
      const p2Rem = p2Group ? `${countRemainingGroup(p2Group)}구` : '오픈';
      document.getElementById('p1Name').textContent = p1Group === 'solid' ? '나(단색)' : (p1Group === 'stripe' ? '나(띠)' : '나');
      document.getElementById('p1Score').textContent = p1Rem;
      p2Dot.style.display = 'inline-block';
      p2Label.textContent = p2Group === 'solid' ? 'AI(단색)' : (p2Group === 'stripe' ? 'AI(띠)' : 'AI');
      p2Val.textContent = p2Rem;
      comboIcon.textContent = '🎱';
      comboVal.textContent = ballInHand ? '프리볼' : (turn === 0 ? '내 턴' : 'AI 턴');
      p1Pill.classList.toggle('active-turn', turn === 0); p2Pill.classList.toggle('active-turn', turn === 1);
    }
  }

  function getActiveCueBall() {
    if (gameMode === 'pocket') return balls[0];
    return ((gameMode === 'ai' || gameMode === '3cushion') && turn === 1) ? balls[1] : balls[0];
  }
  function getOpponentCueBall() {
    if (gameMode === 'pocket') return null;
    return ((gameMode === 'ai' || gameMode === '3cushion') && turn === 1) ? balls[0] : balls[1];
  }

  function isTargetFoulBall(ball) {
    if (!ball) return false;
    if (gameMode !== 'pocket') return ball === getOpponentCueBall();
    const myGrp = turn === 0 ? p1Group : p2Group;
    if (ball.group === 'eight') return myGrp ? countRemainingGroup(myGrp) > 0 : true;
    if (!myGrp) return false;
    return ball.group !== myGrp;
  }
  function ensureScopeSize() {
    const dpr = window.devicePixelRatio || 1;
    const sRect = spinPad.getBoundingClientRect();
    const sw = Math.floor(Math.max(80, Math.floor(sRect.width || spinPad.clientWidth || 150)) * dpr);
    const sh = Math.floor(Math.max(80, Math.floor(sRect.height || spinPad.clientHeight || 142)) * dpr);
    if (scopeCanvas.width !== sw || scopeCanvas.height !== sh) { scopeCanvas.width = sw; scopeCanvas.height = sh; }
    const eRect = elevBox.getBoundingClientRect();
    const ew = Math.floor(Math.max(70, Math.floor(eRect.width || elevBox.clientWidth || 100)) * dpr);
    const eh = Math.floor(Math.max(80, Math.floor(eRect.height || elevBox.clientHeight || 142)) * dpr);
    if (elevCanvas.width !== ew || elevCanvas.height !== eh) { elevCanvas.width = ew; elevCanvas.height = eh; }
  }
  function resizeCanvas() {
    const winW = (window.visualViewport ? window.visualViewport.width : window.innerWidth) || 900;
    const winH = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || 650;
    const mobileLayout = winW <= 780;
    const topH = topBar ? topBar.offsetHeight : 64;
    const dockH = controlDock ? controlDock.offsetHeight : 210;
    const availW = Math.max(220, (tableStage.clientWidth || (winW - 24)) - 6);
    const availH = Math.max(150, (tableStage.clientHeight || (winH - topH - dockH - 32)) - 6);
    const nextPortrait = mobileLayout && (availH > availW * 0.95);
    const nextScale = nextPortrait ? Math.min(availW / TABLE_H, availH / TABLE_W) : Math.min(availW / TABLE_W, availH / TABLE_H);
    const safeScale = Math.max(0.20, nextScale);
    const dispW = Math.floor((nextPortrait ? TABLE_H : TABLE_W) * safeScale);
    const dispH = Math.floor((nextPortrait ? TABLE_W : TABLE_H) * safeScale);
    if (dispW !== lastDispW || dispH !== lastDispH || nextPortrait !== isPortrait) {
      isPortrait = nextPortrait; scale = safeScale; lastDispW = dispW; lastDispH = dispH;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = dispW * dpr; canvas.height = dispH * dpr;
      canvas.style.width = `${dispW}px`; canvas.style.height = `${dispH}px`;
    }
    ensureScopeSize();
  }
  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const rx = (clientX - rect.left) / scale, ry = (clientY - rect.top) / scale;
    return isPortrait ? { x: ry, y: TABLE_H - rx } : { x: rx, y: ry };
  }

  function updateAngleUI() {
    // 각도는 당점 뷰 캔버스 내부에서 실시간 렌더링됨
  }

  function canPlaceCueAt(x, y) {
    const minX = PLAY_X + BALL_R + 2, maxX = PLAY_X + PLAY_W - BALL_R - 2;
    const minY = PLAY_Y + BALL_R + 2, maxY = PLAY_Y + PLAY_H - BALL_R - 2;
    if (x < minX || x > maxX || y < minY || y > maxY) return false;
    for (const p of POCKETS) {
      if (Math.hypot(x - p.x, y - p.y) < POCKET_R + BALL_R * 0.6) return false;
    }
    for (let i = 1; i < balls.length; i++) {
      if (!balls[i].potted && Math.hypot(x - balls[i].x, y - balls[i].y) < BALL_R * 2 + 2) return false;
    }
    return true;
  }

  function getAimTelemetry() {
    const cue = getActiveCueBall();
    const dirX = Math.cos(aimAngle), dirY = Math.sin(aimAngle);
    const perpX = -dirY, perpY = dirX;
    let minT = 1200, hitBall = null;
    if (dirX > 0) minT = Math.min(minT, (PLAY_X + PLAY_W - BALL_R - cue.x) / dirX);
    if (dirX < 0) minT = Math.min(minT, (PLAY_X + BALL_R - cue.x) / dirX);
    if (dirY > 0) minT = Math.min(minT, (PLAY_Y + PLAY_H - BALL_R - cue.y) / dirY);
    if (dirY < 0) minT = Math.min(minT, (PLAY_Y + BALL_R - cue.y) / dirY);
    const viewBalls = [];
    let bestAlignedBall = null, bestAlignedAbsLat = Infinity;
    for (const other of balls) {
      if (other === cue || other.potted) continue;
      const ocx = other.x - cue.x, ocy = other.y - cue.y;
      const proj = ocx * dirX + ocy * dirY, lateral = ocx * perpX + ocy * perpY;
      if (proj > 0) {
        if (Math.abs(lateral) < BALL_R * 8.5) {
          viewBalls.push({ ball: other, proj, lateral });
          if (Math.abs(lateral) < bestAlignedAbsLat) { bestAlignedAbsLat = Math.abs(lateral); bestAlignedBall = { ball: other, proj, lateral }; }
        }
        const sumR = BALL_R * 2;
        if (Math.abs(lateral) < sumR) {
          const t = proj - Math.sqrt(sumR * sumR - lateral * lateral);
          if (t > 0 && t < minT) { minT = t; hitBall = other; }
        }
      }
    }
    viewBalls.sort((a, b) => b.proj - a.proj);
    const focusTarget = hitBall ? (viewBalls.find(v => v.ball === hitBall) || bestAlignedBall) : bestAlignedBall;
    return { cue, dirX, dirY, minT, hitBall, viewBalls, focusTarget };
  }
  function getSpinScopeMetrics(w, h) {
    const cx = w * 0.5, cy = h * 0.54;
    const cueR = Math.min(h * 0.42, w * 0.34, 58);
    return { cx, cy, cueR };
  }
  function getElevScopeMetrics(w, h) {
    const groundY = h - 18;
    const ballSideR = Math.min(22, h * 0.18, w * 0.18);
    const ballSideX = w - ballSideR - 12;
    const ballSideY = groundY - ballSideR;
    const elevRad = (elevationDeg * Math.PI) / 180;
    const contactX = ballSideX - ballSideR * Math.cos(elevRad * 0.75);
    const contactY = ballSideY - ballSideR * Math.sin(elevRad * 0.75) + spinY * (ballSideR * 0.45) * Math.cos(elevRad);
    const sideCueLen = Math.max(44, Math.min(w - ballSideR * 2 - 22, 160));
    return { groundY, ballSideR, ballSideX, ballSideY, contactX, contactY, sideCueLen };
  }
  function setElevationDeg(deg) {
    elevationDeg = Math.max(0, Math.min(70, Math.round(deg)));
  }
  function renderSpinScope(telemetry) {
    if (scopeCanvas.width === 0 || scopeCanvas.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const w = scopeCanvas.width / dpr, h = scopeCanvas.height / dpr;
    sCtx.save();
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sCtx.clearRect(0, 0, w, h);
    const { cx, cy, cueR } = getSpinScopeMetrics(w, h);
    sCtx.fillStyle = CLOTH_THEMES[clothIdx].dark;
    sCtx.fillRect(0, cy + cueR * 0.45, w, h - (cy + cueR * 0.45));
    sCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)'; sCtx.lineWidth = 1;
    sCtx.beginPath();
    sCtx.moveTo(8, cy); sCtx.lineTo(w - 8, cy);
    sCtx.moveTo(cx, 6); sCtx.lineTo(cx, h - 6);
    sCtx.stroke();
    
    for (const item of telemetry.viewBalls) {
      const tb = item.ball;
      const distRatio = Math.min(1, Math.max(0, (item.proj - 30) / 880));
      const baseRatio = 0.95 - distRatio * 0.22;
      const targetR = cueR * Math.min(0.98, baseRatio * 1.10);
      const tx = cx + (item.lateral / (BALL_R * 2)) * (cueR + targetR);
      const ty = cy - 3 - distRatio * 6;
      if (tx + targetR < 0 || tx - targetR > w) continue;
      sCtx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      sCtx.beginPath(); sCtx.ellipse(tx, cy + cueR * 0.65, targetR * 0.9, targetR * 0.25, 0, 0, Math.PI * 2); sCtx.fill();
      const tGrad = sCtx.createRadialGradient(tx - targetR * 0.3, ty - targetR * 0.35, targetR * 0.1, tx, ty, targetR);
      tGrad.addColorStop(0, tb.colorLight); tGrad.addColorStop(0.55, tb.colorMain); tGrad.addColorStop(1, tb.colorDark);
      sCtx.fillStyle = tGrad;
      sCtx.beginPath(); sCtx.arc(tx, ty, targetR, 0, Math.PI * 2); sCtx.fill();
      if (tb.group === 'stripe') {
        sCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        sCtx.fillRect(tx - targetR * 0.85, ty - targetR * 0.25, targetR * 1.7, targetR * 0.5);
      }
      const absLatItem = Math.abs(item.lateral);
      if (absLatItem < BALL_R * 2) {
        const contactAlpha = Math.max(0.08, (1 - absLatItem / (BALL_R * 2)) * 0.55);
        sCtx.strokeStyle = isTargetFoulBall(tb) ? `rgba(248, 113, 113, ${contactAlpha})` : `rgba(253, 224, 71, ${contactAlpha})`;
        sCtx.lineWidth = 1.2;
        sCtx.beginPath(); sCtx.arc(tx, ty, targetR + 1, 0, Math.PI * 2); sCtx.stroke();
      }
    }

    let thicknessText = '쿠션 조준';
    let thicknessColor = '#94a3b8';
    if (telemetry.focusTarget) {
      const ft = telemetry.focusTarget, absLat = Math.abs(ft.lateral);
      if (absLat < BALL_R * 2) {
        const thickPct = Math.round((1 - absLat / (BALL_R * 2)) * 100);
        const sideText = ft.lateral > 0.4 ? '우 ' : (ft.lateral < -0.4 ? '좌 ' : '');
        const isFoul = isTargetFoulBall(ft.ball);
        const numPrefix = ft.ball.num ? `${ft.ball.num}번 ` : '';
        thicknessText = isFoul ? `⚠️ ${numPrefix}파울 ${thickPct}%` : `${numPrefix}${sideText}두께 ${thickPct}%`;
        thicknessColor = isFoul ? '#f87171' : '#fde047';
      } else {
        thicknessText = '빗겨감';
      }
    }

    
    /*
    const activeCue = telemetry.cue;
    sCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    sCtx.beginPath(); sCtx.ellipse(cx, cy + cueR * 0.86, cueR * 0.95, cueR * 0.26, 0, 0, Math.PI * 2); sCtx.fill();
    sCtx.save();
    sCtx.globalAlpha = 0.62;
    const cGrad = sCtx.createRadialGradient(cx - cueR * 0.32, cy - cueR * 0.35, cueR * 0.1, cx, cy, cueR);
    cGrad.addColorStop(0, activeCue.colorLight); cGrad.addColorStop(0.65, activeCue.colorMain); cGrad.addColorStop(1, activeCue.colorDark);
    sCtx.fillStyle = cGrad;
    sCtx.beginPath(); sCtx.arc(cx, cy, cueR, 0, Math.PI * 2); sCtx.fill();
    sCtx.restore();
    */

    // 당점뷰 조준뷰 흰공 투명도 rgba(255, 255, 255, 0.x)
    sCtx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    sCtx.beginPath(); sCtx.arc(cx, cy, cueR, 0, Math.PI * 2); sCtx.fill();

    sCtx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; sCtx.lineWidth = 1.8;
    sCtx.beginPath(); sCtx.arc(cx, cy, cueR, 0, Math.PI * 2); sCtx.stroke();
    sCtx.strokeStyle = 'rgba(255, 255, 255, 0.38)'; sCtx.lineWidth = 1.1;
    sCtx.beginPath();
    sCtx.moveTo(cx - cueR * 0.82, cy); sCtx.lineTo(cx + cueR * 0.82, cy);
    sCtx.moveTo(cx, cy - cueR * 0.82); sCtx.lineTo(cx, cy + cueR * 0.82);
    sCtx.stroke();
    const elevRad = (elevationDeg * Math.PI) / 180;
    const tipX = cx + spinX * (cueR * 0.96);
    const tipY = cy + (spinY * Math.cos(elevRad * 0.65) - Math.sin(elevRad) * 0.38) * (cueR * 0.96);
    if (elevationDeg > 2) {
      const shaftUpLen = Math.sin(elevRad) * cueR * 1.45;
      const shaftGrad = sCtx.createLinearGradient(tipX, tipY, tipX, tipY - shaftUpLen);
      shaftGrad.addColorStop(0, 'rgba(56, 189, 248, 0.9)');
      shaftGrad.addColorStop(0.25, 'rgba(253, 230, 138, 0.88)');
      shaftGrad.addColorStop(1, 'rgba(180, 83, 9, 0.35)');
      sCtx.strokeStyle = shaftGrad; sCtx.lineWidth = 5; sCtx.lineCap = 'round';
      sCtx.beginPath(); sCtx.moveTo(tipX, tipY); sCtx.lineTo(tipX, tipY - shaftUpLen); sCtx.stroke();
    }
    sCtx.fillStyle = '#ef4444';
    sCtx.beginPath(); sCtx.arc(tipX, tipY, 6, 0, Math.PI * 2); sCtx.fill();
    sCtx.strokeStyle = '#ffffff'; sCtx.lineWidth = 1.6; sCtx.stroke();
    sCtx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    sCtx.font = '700 10px Pretendard, sans-serif';
    sCtx.textAlign = 'left';

        const spinParts = [];
    if (spinY < -0.2) spinParts.push('밀어'); else if (spinY > 0.2) spinParts.push('끌어');
    if (spinX < -0.2) spinParts.push('좌회'); else if (spinX > 0.2) spinParts.push('우회');
    const spinText = `당점: ${spinParts.length ? spinParts.join('+') : '정중앙'}`;
    const degVal = ((aimAngle * 180 / Math.PI) % 360 + 360) % 360;

    sCtx.textAlign = 'left';
    sCtx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    sCtx.font = '700 10.5px Pretendard, sans-serif';
    sCtx.fillText('당점 뷰', 8, 16);

    sCtx.fillStyle = '#e2e8f0';
    sCtx.font = '700 11px Pretendard, sans-serif';
    sCtx.fillText(spinText, 8, 42);

    sCtx.fillStyle = '#fbbf24';
    sCtx.font = '800 11px Pretendard, sans-serif';
    sCtx.fillText(`${degVal.toFixed(2)}°`, 8, 68);

    sCtx.fillStyle = thicknessColor;
    sCtx.font = '800 11px Pretendard, sans-serif';
    sCtx.fillText(thicknessText, 8, 94);

    
    sCtx.restore();
  }
  function renderElevationScope(telemetry) {
    if (elevCanvas.width === 0 || elevCanvas.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const w = elevCanvas.width / dpr, h = elevCanvas.height / dpr;
    eCtx.save();
    eCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    eCtx.clearRect(0, 0, w, h);
    const { groundY, ballSideR, ballSideX, ballSideY, contactX, contactY, sideCueLen } = getElevScopeMetrics(w, h);
    eCtx.fillStyle = CLOTH_THEMES[clothIdx].dark;
    eCtx.fillRect(0, groundY, w, h - groundY);
    eCtx.strokeStyle = 'rgba(148, 163, 184, 0.65)'; eCtx.lineWidth = 1.5;
    eCtx.beginPath(); eCtx.moveTo(8, groundY); eCtx.lineTo(w - 8, groundY); eCtx.stroke();
    eCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    eCtx.beginPath(); eCtx.ellipse(ballSideX, groundY, ballSideR * 1.05, 4, 0, 0, Math.PI * 2); eCtx.fill();
    const activeCue = telemetry.cue;
    const sbGrad = eCtx.createRadialGradient(ballSideX - ballSideR * 0.32, ballSideY - ballSideR * 0.35, ballSideR * 0.12, ballSideX, ballSideY, ballSideR);
    sbGrad.addColorStop(0, activeCue.colorLight); sbGrad.addColorStop(0.6, activeCue.colorMain); sbGrad.addColorStop(1, activeCue.colorDark);
    eCtx.fillStyle = sbGrad;
    eCtx.beginPath(); eCtx.arc(ballSideX, ballSideY, ballSideR, 0, Math.PI * 2); eCtx.fill();
    const elevRad = (elevationDeg * Math.PI) / 180;
    eCtx.strokeStyle = 'rgba(251, 191, 36, 0.4)'; eCtx.lineWidth = 1; eCtx.setLineDash([3, 3]);
    eCtx.beginPath(); eCtx.moveTo(contactX, contactY); eCtx.lineTo(Math.max(10, contactX - sideCueLen - 16), contactY); eCtx.stroke();
    eCtx.setLineDash([]);
    if (elevationDeg > 0) {
      const arcR = Math.min(34, w * 0.32);
      eCtx.fillStyle = 'rgba(251, 191, 36, 0.25)';
      eCtx.beginPath(); eCtx.moveTo(contactX, contactY);
      eCtx.arc(contactX, contactY, arcR, Math.PI, Math.PI + elevRad, false);
      eCtx.closePath(); eCtx.fill();
      eCtx.strokeStyle = 'rgba(251, 191, 36, 0.75)'; eCtx.lineWidth = 1.4;
      eCtx.beginPath(); eCtx.arc(contactX, contactY, arcR, Math.PI, Math.PI + elevRad, false); eCtx.stroke();
    }
    const sidePull = shotPower * 12;
    eCtx.save();
    eCtx.translate(contactX, contactY); eCtx.rotate(elevRad);
    const scGrad = eCtx.createLinearGradient(-sidePull, 0, -sidePull - sideCueLen, 0);
    scGrad.addColorStop(0, '#38bdf8'); scGrad.addColorStop(0.1, '#f8fafc');
    scGrad.addColorStop(0.22, '#fde68a'); scGrad.addColorStop(0.75, '#b45309'); scGrad.addColorStop(1, '#451a03');
    eCtx.fillStyle = scGrad;
    eCtx.beginPath();
    eCtx.moveTo(-sidePull - 1, -2.5); eCtx.lineTo(-sidePull - sideCueLen, -5.0);
    eCtx.lineTo(-sidePull - sideCueLen, 5.0); eCtx.lineTo(-sidePull - 1, 2.5);
    eCtx.closePath(); eCtx.fill();
    const buttX = -sidePull - sideCueLen + 4;
    eCtx.fillStyle = '#fbbf24';
    eCtx.beginPath(); eCtx.arc(buttX, 0, 5.2, 0, Math.PI * 2); eCtx.fill();
    eCtx.strokeStyle = '#1c1917'; eCtx.lineWidth = 1.5; eCtx.stroke();
    eCtx.restore();
    eCtx.fillStyle = elevationDeg > 0 ? '#fbbf24' : '#94a3b8';
    eCtx.font = '800 10.5px Pretendard, sans-serif'; eCtx.textAlign = 'left';
    eCtx.fillText(`고각 ${elevationDeg}°`, 8, 14);
    eCtx.restore();
  }
  function render() {
    if (canvas.width === 0 || canvas.height === 0) resizeCanvas();
    ensureScopeSize();
    const telemetry = getAimTelemetry();
    renderSpinScope(telemetry); renderElevationScope(telemetry);
    const dpr = window.devicePixelRatio || 1;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (isPortrait) { ctx.translate(TABLE_H * scale, 0); ctx.rotate(Math.PI / 2); }
    ctx.scale(scale, scale);
    const theme = CLOTH_THEMES[clothIdx];
    const woodGrad = ctx.createLinearGradient(0, 0, TABLE_W, TABLE_H);
    woodGrad.addColorStop(0, '#4a2c18'); woodGrad.addColorStop(0.5, '#361f10'); woodGrad.addColorStop(1, '#261409');
    roundRect(ctx, 0, 0, TABLE_W, TABLE_H, 26);
    ctx.fillStyle = woodGrad; ctx.fill();
    roundRect(ctx, 4, 4, TABLE_W - 8, TABLE_H - 8, 22);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)'; ctx.lineWidth = 2; ctx.stroke();
    const corners = [[0, 0, 0], [TABLE_W, 0, Math.PI / 2], [TABLE_W, TABLE_H, Math.PI], [0, TABLE_H, -Math.PI / 2]];
    for (const [cx, cy, rot] of corners) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(0, 0, 26, 0);
      ctx.lineTo(42, 0); ctx.lineTo(0, 42); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const clothGrad = ctx.createRadialGradient(TABLE_W / 2, TABLE_H / 2, 40, TABLE_W / 2, TABLE_H / 2, TABLE_W * 0.62);
    clothGrad.addColorStop(0, theme.light); clothGrad.addColorStop(0.65, theme.main); clothGrad.addColorStop(1, theme.dark);
    ctx.fillStyle = clothGrad;
    ctx.fillRect(PLAY_X - 10, PLAY_Y - 10, PLAY_W + 20, PLAY_H + 20);
    ctx.fillStyle = theme.cushion;
    ctx.fillRect(PLAY_X, PLAY_Y - 10, PLAY_W, 10); ctx.fillRect(PLAY_X, PLAY_Y + PLAY_H, PLAY_W, 10);
    ctx.fillRect(PLAY_X - 10, PLAY_Y, 10, PLAY_H); ctx.fillRect(PLAY_X + PLAY_W, PLAY_Y, 10, PLAY_H);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)'; ctx.lineWidth = 4;
    ctx.strokeRect(PLAY_X, PLAY_Y, PLAY_W, PLAY_H);
    if (gameMode === 'pocket') {
      for (const p of POCKETS) {
        ctx.fillStyle = '#451a03';
        ctx.beginPath(); ctx.arc(p.x, p.y, POCKET_R + 4, 0, Math.PI * 2); ctx.fill();
        const pGrad = ctx.createRadialGradient(p.x - 3, p.y - 3, 2, p.x, p.y, POCKET_R);
        pGrad.addColorStop(0, '#09090b'); pGrad.addColorStop(0.8, '#18181b'); pGrad.addColorStop(1, '#27272a');
        ctx.fillStyle = pGrad;
        ctx.beginPath(); ctx.arc(p.x, p.y, POCKET_R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, POCKET_R, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.fillStyle = '#fef3c7';
    for (let i = 1; i <= 7; i++) {
      if (gameMode === 'pocket' && i === 4) continue;
      const px = PLAY_X + (PLAY_W / 8) * i;
      drawDiamond(px, RAIL * 0.42, 4.2); drawDiamond(px, TABLE_H - RAIL * 0.42, 4.2);
    }
    for (let j = 1; j <= 3; j++) {
      const py = PLAY_Y + (PLAY_H / 4) * j;
      drawDiamond(RAIL * 0.42, py, 4.2); drawDiamond(TABLE_W - RAIL * 0.42, py, 4.2);
    }
    if (gameMode === 'pocket' && ballInHand && turn === 0 && !isMoving) {
      const cue = balls[0];
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(cue.x, cue.y, BALL_R + 7, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (!isMoving && !gameEnded && !aiThinking) drawAimGuideAndCue(telemetry);
    for (const b of balls) {
      if (!b.potted) drawBall3D(b);
    }
    ctx.restore();
  }
  function drawDiamond(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.75, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.75, y);
    ctx.closePath(); ctx.fill();
  }
  function drawAimGuideAndCue(telemetry) {
    const { cue, dirX, dirY, minT, hitBall } = telemetry;
    const endX = cue.x + dirX * minT, endY = cue.y + dirY * minT;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(cue.x, cue.y); ctx.lineTo(endX, endY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = hitBall ? '#fde047' : 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(endX, endY, BALL_R, 0, Math.PI * 2); ctx.stroke();
    if (hitBall) {
      const nx = (hitBall.x - endX) / (BALL_R * 2), ny = (hitBall.y - endY) / (BALL_R * 2);
      const targetAngle = Math.atan2(ny, nx);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(hitBall.x, hitBall.y);
      ctx.lineTo(hitBall.x + Math.cos(targetAngle) * (gameMode === 'pocket' ? 110 : 65), hitBall.y + Math.sin(targetAngle) * (gameMode === 'pocket' ? 110 : 65)); ctx.stroke();
      const dot = dirX * nx + dirY * ny;
      let tx = dirX - dot * nx, ty = dirY - dot * ny;
      const tLen = Math.hypot(tx, ty);
      if (tLen > 0.05) {
        tx /= tLen; ty /= tLen;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(endX, endY); ctx.lineTo(endX + tx * 85, endY + ty * 85); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
    const elevRad = (elevationDeg * Math.PI) / 180;
    const cosElev = Math.cos(elevRad), sinElev = Math.sin(elevRad);
    const baseTipOffset = 22 * cosElev + (1 - cosElev) * 6;
    const pullOffset = baseTipOffset + shotPower * 90 * Math.max(0.35, cosElev);
    const cueLen = 290 * Math.max(0.26, cosElev);
    const buttLift = sinElev * 28;
    ctx.save();
    ctx.translate(cue.x, cue.y); ctx.rotate(aimAngle + Math.PI);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.38 - sinElev * 0.14})`;
    ctx.beginPath();
    ctx.moveTo(pullOffset + 4, 3);
    ctx.lineTo(pullOffset + cueLen + 6, 6 + buttLift * 0.85);
    ctx.lineTo(pullOffset + cueLen + 6, 14 + buttLift * 0.85);
    ctx.lineTo(pullOffset + 4, 8);
    ctx.closePath(); ctx.fill();
    const perspectiveThick = 5.2 + sinElev * 3.4;
    const cueGrad = ctx.createLinearGradient(pullOffset, 0, pullOffset + cueLen, 0);
    cueGrad.addColorStop(0, '#38bdf8'); cueGrad.addColorStop(0.03, '#f8fafc');
    cueGrad.addColorStop(0.06, '#fde68a'); cueGrad.addColorStop(0.55, '#b45309');
    cueGrad.addColorStop(0.57, '#1c1917'); cueGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = cueGrad;
    ctx.beginPath();
    ctx.moveTo(pullOffset, -2.6);
    ctx.lineTo(pullOffset + cueLen, -perspectiveThick - buttLift * 0.35);
    ctx.lineTo(pullOffset + cueLen, perspectiveThick - buttLift * 0.35);
    ctx.lineTo(pullOffset, 2.6);
    ctx.closePath(); ctx.fill();
    if (elevationDeg > 0) {
      ctx.rotate(-(aimAngle + Math.PI));
      ctx.fillStyle = 'rgba(20, 18, 16, 0.82)';
      roundRect(ctx, -22, -BALL_R - 24, 44, 17, 6);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.font = '800 10.5px Pretendard, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`▲${elevationDeg}°`, 0, -BALL_R - 15.5);
    }
    ctx.restore();
  }
  function drawBall3D(b) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath(); ctx.ellipse(b.x + 3.2, b.y + 4.2, BALL_R * 1.02, BALL_R * 0.92, 0, 0, Math.PI * 2); ctx.fill();
    const grad = ctx.createRadialGradient(b.x - BALL_R * 0.32, b.y - BALL_R * 0.35, BALL_R * 0.1, b.x, b.y, BALL_R);
    grad.addColorStop(0, b.colorLight); grad.addColorStop(0.55, b.colorMain); grad.addColorStop(1, b.colorDark);
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2); ctx.fill();
    if (b.group === 'stripe') {
      ctx.save();
      ctx.beginPath(); ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(b.x - BALL_R, b.y - BALL_R, BALL_R * 2, BALL_R * 2);
      ctx.fillStyle = b.colorMain;
      ctx.fillRect(b.x - BALL_R, b.y - BALL_R * 0.56, BALL_R * 2, BALL_R * 1.12);
      const shade = ctx.createRadialGradient(b.x - BALL_R * 0.3, b.y - BALL_R * 0.3, 2, b.x, b.y, BALL_R);
      shade.addColorStop(0, 'rgba(255,255,255,0.25)');
      shade.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = shade;
      ctx.fillRect(b.x - BALL_R, b.y - BALL_R, BALL_R * 2, BALL_R * 2);
      ctx.restore();
    }
    if (b.num > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(b.x, b.y, BALL_R * 0.48, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 8.5px Pretendard, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(b.num), b.x, b.y + 0.5);
    } else if (b.hasDot && b.q) {
      const rot = qRotateVec(b.q, FIXED_DOT_LOCAL);
      if (rot[2] > 0) {
        ctx.save();
        ctx.beginPath(); ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2); ctx.clip();
        const px = b.x + rot[0] * BALL_R * 0.94;
        const py = b.y + rot[1] * BALL_R * 0.94;
        const dotR = BALL_R * 0.16;
        ctx.beginPath();
        ctx.ellipse(px, py, dotR, dotR * Math.max(0.15, rot[2]), Math.atan2(rot[1], rot[0]), 0, Math.PI * 2);
        ctx.fillStyle = '#dc2626';
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.beginPath(); ctx.ellipse(b.x - BALL_R * 0.34, b.y - BALL_R * 0.36, BALL_R * 0.25, BALL_R * 0.15, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  let isAiming = false;
  function handleAimPointer(clientX, clientY) {
    if (isMoving || gameEnded || aiThinking || isReplaying) return;
    const pt = clientToLogical(clientX, clientY), cue = getActiveCueBall();
    if (isPlacingCue) {
      if (canPlaceCueAt(pt.x, pt.y)) { cue.x = pt.x; cue.y = pt.y; }
      return;
    }
    aimAngle = Math.atan2(pt.y - cue.y, pt.x - cue.x);
    updateAngleUI();
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (isMoving || gameEnded || aiThinking || isReplaying) return;
    const pt = clientToLogical(e.clientX, e.clientY), cue = getActiveCueBall();
    if (gameMode === 'pocket' && ballInHand && turn === 0 && Math.hypot(pt.x - cue.x, pt.y - cue.y) < BALL_R * 2.5) {
      isPlacingCue = true;
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      return;
    }
    isAiming = true;
    if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    handleAimPointer(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (isPlacingCue || isAiming) handleAimPointer(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerup', () => { isAiming = false; isPlacingCue = false; });
  canvas.addEventListener('pointercancel', () => { isAiming = false; isPlacingCue = false; });
  function bindFineRotate(btn, deltaDeg) {
    let holdTimer = null, holdInterval = null;
    const step = () => { if (!isMoving && !aiThinking && !isReplaying) { aimAngle += (deltaDeg * Math.PI) / 180; updateAngleUI(); } };
    const stopHold = () => { clearTimeout(holdTimer); clearInterval(holdInterval); };
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault(); step();
      holdTimer = setTimeout(() => { holdInterval = setInterval(step, 40); }, 280);
    });
    btn.addEventListener('pointerup', stopHold); btn.addEventListener('pointerleave', stopHold); btn.addEventListener('pointercancel', stopHold);
  }
  bindFineRotate(document.getElementById('fineLeftBtn'), -0.05);
  bindFineRotate(document.getElementById('fineRightBtn'), 0.05);
  const spinLabel = document.getElementById('spinLabel');
  
  function updateSpinUI() {
    // 당점 상태는 당점 뷰 캔버스 내부에서 실시간 렌더링됨
  }

  
  function handleSpinPointer(clientX, clientY) {
    const rect = spinPad.getBoundingClientRect();
    const { cueR } = getSpinScopeMetrics(rect.width, rect.height);
    const cx = rect.left + rect.width * 0.5, cy = rect.top + rect.height * 0.54;
    let nx = (clientX - cx) / (cueR * 0.85), ny = (clientY - cy) / (cueR * 0.85);
    const dist = Math.hypot(nx, ny);
    if (dist > 0.85) { nx = (nx / dist) * 0.85; ny = (ny / dist) * 0.85; }
    spinX = Number(nx.toFixed(2)); spinY = Number(ny.toFixed(2));
    updateSpinUI();
  }
  let spinPadDragMode = null, spinPadLastX = 0;
  spinPad.addEventListener('pointerdown', (e) => {
    if (isMoving || gameEnded || aiThinking || isReplaying) return;
    const rect = spinPad.getBoundingClientRect();
    const { cueR } = getSpinScopeMetrics(rect.width, rect.height);
    const cx = rect.left + rect.width * 0.5, cy = rect.top + rect.height * 0.54;
    const distFromCenter = Math.hypot(e.clientX - cx, e.clientY - cy);
    if (spinPad.setPointerCapture) spinPad.setPointerCapture(e.pointerId);
    if (distFromCenter <= cueR) {
      spinPadDragMode = 'spin'; handleSpinPointer(e.clientX, e.clientY);
    } else {
      spinPadDragMode = 'aim'; spinPadLastX = e.clientX;
    }
  });
  spinPad.addEventListener('pointermove', (e) => {
    if (!spinPadDragMode) return;
    if (spinPadDragMode === 'spin') {
      handleSpinPointer(e.clientX, e.clientY);
    } else if (spinPadDragMode === 'aim') {
      if (isMoving || gameEnded || aiThinking || isReplaying) return;
      const dx = e.clientX - spinPadLastX;
      spinPadLastX = e.clientX;
      aimAngle += (dx * 0.08 * Math.PI) / 180;
      updateAngleUI();
    }
  });
  spinPad.addEventListener('pointerup', () => { spinPadDragMode = null; });
  spinPad.addEventListener('pointercancel', () => { spinPadDragMode = null; });
  function handleElevPointer(clientX, clientY) {
    if (isMoving || gameEnded || aiThinking || isReplaying) return;
    const rect = elevBox.getBoundingClientRect();
    const { contactX, contactY } = getElevScopeMetrics(rect.width, rect.height);
    const localX = clientX - rect.left, localY = clientY - rect.top;
    const dx = Math.max(8, contactX - localX), dy = contactY - localY;
    setElevationDeg((Math.atan2(dy, dx) * 180) / Math.PI);
  }
  let isElevDragging = false;
  elevBox.addEventListener('pointerdown', (e) => {
    if (isMoving || gameEnded || aiThinking || isReplaying) return;
    isElevDragging = true;
    if (elevBox.setPointerCapture) elevBox.setPointerCapture(e.pointerId);
    handleElevPointer(e.clientX, e.clientY);
  });
  elevBox.addEventListener('pointermove', (e) => {
    if (isElevDragging) handleElevPointer(e.clientX, e.clientY);
  });
  elevBox.addEventListener('pointerup', () => { isElevDragging = false; });
  elevBox.addEventListener('pointercancel', () => { isElevDragging = false; });
  document.querySelectorAll('.spin-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (isMoving || gameEnded || aiThinking || isReplaying) return;
      spinX = Number(btn.dataset.sx); spinY = Number(btn.dataset.sy);
      updateSpinUI();
    });
  });
  const powerTrack = document.getElementById('powerTrack'), powerFill = document.getElementById('powerFill');
  
  const powerText = document.getElementById('powerText');
  function updatePowerBar(p) {
    shotPower = Math.max(0, Math.min(1, p));
    const pct = Math.round(shotPower * 100);
    powerFill.style.width = `${pct}%`;
    powerText.textContent = pct > 3 ? `손을 떼면 ${pct}% 세기로 샷 발사!` : '여기를 좌→우로 드래그 후 떼면 샷!';
  }

  powerTrack.addEventListener('pointerdown', (e) => {
    if (isMoving || gameEnded || aiThinking || isReplaying) return;
    isPulling = true;
    if (powerTrack.setPointerCapture) powerTrack.setPointerCapture(e.pointerId);
    const rect = powerTrack.getBoundingClientRect();
    updatePowerBar((e.clientX - rect.left) / (rect.width * 0.92));
  });
  powerTrack.addEventListener('pointermove', (e) => {
    if (!isPulling) return;
    const rect = powerTrack.getBoundingClientRect();
    updatePowerBar((e.clientX - rect.left) / (rect.width * 0.92));
  });
  powerTrack.addEventListener('pointerup', () => {
    if (!isPulling) return;
    isPulling = false;
    const finalPower = shotPower;
    updatePowerBar(0);
    if (finalPower >= 0.05) shoot(finalPower, false);
  });
  powerTrack.addEventListener('pointercancel', () => { isPulling = false; updatePowerBar(0); });
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      gameMode = tab.dataset.mode;
      startNewMatch();
    });
  });
  document.getElementById('clothBtn').addEventListener('click', (e) => {
    clothIdx = (clothIdx + 1) % CLOTH_THEMES.length;
    e.target.textContent = `🎨`;
  });
  document.getElementById('fsBtn').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      const el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  });
  const volSlider = document.getElementById('volSlider');
  const volIcon = document.getElementById('volIcon');
  volSlider.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    masterVolume = v / 100;
    if (v === 0) volIcon.textContent = '🔇';
    else if (v < 45) volIcon.textContent = '🔉';
    else volIcon.textContent = '🔊';
  });
  document.getElementById('resetBtn').addEventListener('click', startNewMatch);
  undoShotBtn.addEventListener('click', restoreLastShot);
  replayBtn.addEventListener('click', startSlowReplay);
  document.getElementById('modalRestartBtn').addEventListener('click', startNewMatch);
  function loop() {
    updatePhysics();
    render();
    requestAnimationFrame(loop);
  }
  window.addEventListener('resize', resizeCanvas);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resizeCanvas);
  window.addEventListener('load', resizeCanvas);
  resizeCanvas();
  startNewMatch();
  loop();

