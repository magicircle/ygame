// ==========================================
// 💎 몬스터별 경험치(XP) 일괄 설정표
// (여기 숫자만 바꾸면 게임 전체에 바로 반영됩니다)
// ==========================================
const ENEMY_XP = {
  slime: 3,             // 슬라임 (기본)
  bat: 4,               // 흡혈 박쥐 (스웜)
  orangeMushroom: 6,    // 주황버섯 (새끼 적군: Lv.2~)
  skeleton: 10,         // 해골 마법사 (Lv.5~)
  spider: 14,           // 맹독 거미 (돌격형: Lv.7~, 보라색 보석 공유)
  golem: 30,            // 골렘 (Lv.10~)
  ghost: 40,            // 왕유령 (Lv.15~)
  dokkaebi: 80,         // 도깨비 (Lv.20~)
  boss: 100             // 어비스 데몬 로드 (보스)
};

const mushmomImg = new Image();
mushmomImg.src = 'mushroom_1f344.png'; // 👈 주황버섯 원래 파일명으로 복구

const kingSlimeImg = new Image();
kingSlimeImg.src = 'k_slime.png';       // 👈 킹왕짱 슬라임 파일명으로 연결

function spawnEnemy(forceBoss = false, isKingBoss = false) {
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.hypot((canvas.width / 2) / viewZoom, (canvas.height / 2) / viewZoom) + 80;

  const scale = 1 + (player.level - 1) * 0.5;
  const r = Math.random();

  let monster = { x: player.x + Math.cos(angle) * dist, y: player.y + Math.sin(angle) * dist, isBoss: false, isKingBoss: false, hitFlash: 0, squash: 0, animPhase: Math.random() * Math.PI * 2, attackTimer: 4.0 };
  if (isKingBoss) {
    Object.assign(monster, {
      type: 'kingBoss', isBoss: true, isKingBoss: true,
      radius: 32, speed: 40,
      hp: 1800 * scale, maxHp: 1800 * scale,
      xpValue: 0, damage: 38
    });
    spawnFloatingText(player.x, player.y - 75, '👑 킹왕짱 슬라임 보스 출현! (경험치 50% 왕보석) 👑', '#4ade80', true);
    screenShake = 16;
  } else if (forceBoss) {
    Object.assign(monster, { type: 'boss', isBoss: true, radius: 44, speed: 75, hp: 950 * scale, maxHp: 950 * scale, xpValue: ENEMY_XP.boss, damage: 30 });
    spawnFloatingText(player.x, player.y - 65, '⚠️ 어비스 데몬 로드 보스 출현! ⚠️', '#facc15', true);
    screenShake = 12;
  }

  else if (player.level >= 20 && r > 0.94) Object.assign(monster, { type: 'dokkaebi', radius: 25, speed: 78, hp: 300 * scale, maxHp: 300 * scale, xpValue: ENEMY_XP.dokkaebi, damage: 34, attackTimer: 9.0 });
  else if (player.level >= 15 && r > 0.92) Object.assign(monster, { type: 'ghost', radius: 32, speed: 74, hp: 200 * scale, maxHp: 200 * scale, xpValue: ENEMY_XP.ghost, damage: 28, attackTimer: 8.0 });
  else if (player.level >= 10 && r > 0.86) Object.assign(monster, { type: 'golem', radius: 28, speed: 58, hp: 165 * scale, maxHp: 165 * scale, xpValue: ENEMY_XP.golem, damage: 22, attackTimer: 6.0 });
  else if (player.level >= 7 && r > 0.81) {
    const count = 3 + Math.floor(Math.random() * 2); // 맹독 거미 3 ~ 4마리 무리 출현
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 24 + Math.random() * 35;
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: 'spider', isBoss: false, hitFlash: 0, squash: 0,
        animPhase: Math.random() * Math.PI * 2, attackTimer: 99.0,
        radius: 20, speed: 115,
        hp: 90 * scale, maxHp: 90 * scale,
        xpValue: ENEMY_XP.spider, damage: 17
      });
    }
    return count;
  }

  else if (player.level >= 2 && r > 0.76) {
    const count = 5 + Math.floor(Math.random() * 4); // 주황버섯 5 ~ 8마리 무리
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 20 + Math.random() * 35;
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: 'orangeMushroom', isBoss: false, hitFlash: 0, squash: 0,
        animPhase: Math.random() * Math.PI * 2, attackTimer: 99.0,
        radius: 16, speed: 92,
        hp: 28 * scale, maxHp: 28 * scale,
        xpValue: ENEMY_XP.orangeMushroom, damage: 10
      });
    }
    return count;
  }


  else if (player.level >= 5 && r > 0.68) {
    const count = 3 + Math.floor(Math.random() * 3); // 해골 마법사 3 ~ 5마리 그룹
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 24 + Math.random() * 40;
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: 'skeleton', isBoss: false, hitFlash: 0, squash: 0,
        animPhase: Math.random() * Math.PI * 2,
        attackTimer: 3.0 + Math.random() * 2.0, // 동시 사격 방지용 시차 적용
        radius: 16, speed: 88,
        hp: 38 * scale, maxHp: 38 * scale,
        xpValue: ENEMY_XP.skeleton, damage: 12
      });
    }
    return count;
  }

  else {
    const count = 4 + Math.floor(Math.random() * 6); // 4 ~ 9마리 무리
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 18 + Math.random() * 35; // 첫 마리 주변에 오밀조밀 배치
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: 'slime', isBoss: false, hitFlash: 0, squash: 0,
        animPhase: Math.random() * Math.PI * 2, attackTimer: 4.0,
        radius: 15, speed: 96,
        hp: 30 * scale, maxHp: 30 * scale,
        xpValue: ENEMY_XP.slime, damage: 12
      });
    }
    return count; // 생성한 슬라임 마릿수만큼 딜레이를 늘리기 위해 반환
  }
  enemies.push(monster);
  return 1; // 보스나 다른 몬스터는 1마리이므로 1 반환
}

function spawnBatSwarm() {
  const count = 12 + Math.floor(Math.random() * 7); // 12 ~ 18마리 랜덤 출현
  const baseAngle = Math.random() * Math.PI * 2;
  const dist = Math.hypot((canvas.width / 2) / viewZoom, (canvas.height / 2) / viewZoom) + 80;

  const centerX = player.x + Math.cos(baseAngle) * dist;
  const centerY = player.y + Math.sin(baseAngle) * dist;
  const scale = 1 + (player.level - 1) * 0.5;
  const speed = 155; // 기존 박쥐 고유 속도

  for (let i = 0; i < count; i++) {
    const rAngle = Math.random() * Math.PI * 2;
    const rDist = Math.sqrt(Math.random()) * 75; // 반지름 75px 원 안에 뭉쳐서 배치
    const x = centerX + Math.cos(rAngle) * rDist;
    const y = centerY + Math.sin(rAngle) * rDist;

    enemies.push({
      x, y,
      type: 'bat', isBoss: false, hitFlash: 0, squash: 0,
      animPhase: Math.random() * Math.PI * 2, attackTimer: 4.0,
      radius: 12, speed,
      hp: 22 * scale, maxHp: 22 * scale,
      xpValue: ENEMY_XP.bat, damage: 10
    });
  }
}



function getNearestEnemy(fromX = player.x, fromY = player.y, excludeSet = null, maxRange = Infinity) {
  let nearest = null, minDist = maxRange;
  for (const e of enemies) {
    if (e.hp <= 0 || (excludeSet && excludeSet.has(e))) continue;
    const d = Math.hypot(e.x - fromX, e.y - fromY);
    if (d < minDist) { minDist = d; nearest = e; }
  }
  return nearest;
}

// 영웅 기준 X축 ±1000, Y축 ±500(화면 내) 범위 안에서 부메랑과 가장 가까운 적 탐색
// 이미 조준·활성화된 구역(avoidPoints)을 피해 가장 밀집된 적 탐색
// 영웅 기준 X축 ±500, Y축 ±400(화면 내) 범위 안에서 부메랑과 가장 가까운 적 탐색
function getNearestEnemyInScreen(bx, by, excludeSet) {
  let best = null, minD = Infinity;
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    if (excludeSet && excludeSet.has(e)) continue;
    if (Math.abs(e.x - player.x) > 500 || Math.abs(e.y - player.y) > 400) continue;
    const d = Math.hypot(e.x - bx, e.y - by);
    if (d < minD) { minD = d; best = e; }
  }
  return best;
}

function getDensestEnemy(maxRange, clusterRadius, avoidPoints = []) {
  const candidates = enemies.filter(e =>
    e.hp > 0 &&
    Math.hypot(e.x - player.x, e.y - player.y) <= maxRange &&
    !avoidPoints.some(p => Math.hypot(e.x - p.x, e.y - p.y) < p.r)
  );
  let best = null, maxCount = -1;
  for (const c of candidates) {
    const count = candidates.filter(o => Math.hypot(o.x - c.x, o.y - c.y) <= clusterRadius).length;
    if (count > maxCount) { maxCount = count; best = c; }
  }
  return best || getNearestEnemy(player.x, player.y, null, maxRange);
}

function drawMonster(e) {
  ctx.save();
  ctx.translate(e.x, e.y);

  if (e.type !== 'kingBoss') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath(); ctx.ellipse(0, e.radius * 0.85, e.radius * 0.85, e.radius * 0.35, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (e.squash > 0) ctx.scale(1 + e.squash, 1 - e.squash * 0.8);
  const flash = e.hitFlash > 0;

  if (e.type === 'kingBoss') {
    const t = e.animPhase * 1.2;    // 킹왕짱 슬라임 꿀렁 속도
    const wave = Math.sin(t);
    const squashX = wave < 0 ? 1 - wave * 0.28 : 1 - wave * 0.16;
    const squashY = wave < 0 ? 1 + wave * 0.24 : 1 + wave * 0.22;
    const jumpY = wave > 0 ? -Math.pow(wave, 1.4) * 18 : 0;
    const sway = Math.cos(t * 0.5) * 9;

    const w = e.radius * 1.35 * squashX;
    const h = e.radius * 1.70 * squashY;
    const groundY = e.radius * 0.85;

    // 1. 바닥에 고정된 끈적거리는 #7D6464 그림자 모양 점액 흔적
    if (!flash) {
      ctx.save();
      ctx.translate(0, groundY + 2);
      const puddleScale = wave > 0 ? 1 - wave * 0.08 : 1 - wave * 0.12;
      const pw = e.radius * 1.65 * puddleScale;
      const ph = 22 * puddleScale;

      ctx.fillStyle = '#7D6464';
      ctx.strokeStyle = 'rgba(82, 62, 62, 0.75)';
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.moveTo(-pw * 0.95, 0);
      ctx.bezierCurveTo(-pw * 1.08, -ph * 0.65, -pw * 0.45, -ph * 0.95, 0, -ph * 0.82);
      ctx.bezierCurveTo(pw * 0.52, -ph * 0.98, pw * 1.12, -ph * 0.62, pw * 1.02, -ph * 0.1);
      ctx.bezierCurveTo(pw * 1.15, ph * 0.48, pw * 0.68, ph * 0.88, pw * 0.22, ph * 0.72);
      ctx.bezierCurveTo(-pw * 0.12, ph * 0.96, -pw * 0.62, ph * 0.85, -pw * 0.88, ph * 0.45);
      ctx.bezierCurveTo(-pw * 1.10, ph * 0.28, -pw * 1.05, ph * 0.08, -pw * 0.95, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 주변 작은 점액 방울들
      ctx.beginPath();
      ctx.ellipse(-pw * 1.12, ph * 0.18, 9 * puddleScale, 4.5 * puddleScale, -0.2, 0, Math.PI * 2);
      ctx.ellipse(pw * 1.14, ph * 0.25, 11 * puddleScale, 5 * puddleScale, 0.15, 0, Math.PI * 2);
      ctx.ellipse(pw * 0.48, ph * 0.92, 13 * puddleScale, 4 * puddleScale, 0.05, 0, Math.PI * 2);
      ctx.ellipse(-pw * 0.42, ph * 0.88, 8 * puddleScale, 3.5 * puddleScale, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // 표면 습기 광택
      ctx.fillStyle = 'rgba(214, 195, 195, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-pw * 0.35, ph * 0.35, pw * 0.24, ph * 0.14, -0.1, 0, Math.PI * 2);
      ctx.ellipse(pw * 0.42, ph * 0.42, pw * 0.18, ph * 0.11, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(0, groundY + jumpY);

    // 2. 30% 더 굵어진 불규칙 곡선 양팔 & 동글동글 손가락
    const armWaveL = Math.sin(t - 0.6) * 10;
    const armWaveR = Math.cos(t - 0.6) * 10;
    const armGrad = ctx.createLinearGradient(0, -h * 0.85, 0, -h * 0.15);
    if (flash) {
      armGrad.addColorStop(0, '#ffffff');
      armGrad.addColorStop(1, '#dcfce7');
    } else {
      armGrad.addColorStop(0, '#bef264');
      armGrad.addColorStop(0.6, '#34d399');
      armGrad.addColorStop(1, '#059669');
    }
    ctx.fillStyle = armGrad;

    // 왼팔
    ctx.beginPath();
    ctx.moveTo(-w * 0.55, -h * 0.18);
    ctx.bezierCurveTo(-w * 1.05, -h * 0.24, -w * 1.32, -h * 0.45, -w * 1.24, -h * 0.65 + armWaveL);
    ctx.quadraticCurveTo(-w * 1.34, -h * 0.76 + armWaveL, -w * 1.26, -h * 0.86 + armWaveL);
    ctx.arc(-w * 1.17, -h * 0.88 + armWaveL, 9, Math.PI * 1.1, Math.PI * 0.1, false);
    ctx.arc(-w * 1.03, -h * 0.84 + armWaveL, 7.5, Math.PI * 1.1, Math.PI * 0.15, false);
    ctx.arc(-w * 0.91, -h * 0.76 + armWaveL, 6.5, Math.PI * 1.0, Math.PI * 0.2, false);
    ctx.bezierCurveTo(-w * 0.86, -h * 0.62 + armWaveL * 0.6, -w * 0.72, -h * 0.54, -w * 0.52, -h * 0.48);
    ctx.closePath();
    ctx.fill();

    // 오른팔
    ctx.beginPath();
    ctx.moveTo(w * 0.55, -h * 0.18);
    ctx.bezierCurveTo(w * 1.05, -h * 0.24, w * 1.32, -h * 0.45, w * 1.24, -h * 0.63 + armWaveR);
    ctx.quadraticCurveTo(w * 1.34, -h * 0.74 + armWaveR, w * 1.26, -h * 0.84 + armWaveR);
    ctx.arc(w * 1.17, -h * 0.86 + armWaveR, 9, Math.PI * 1.9, Math.PI * 0.9, true);
    ctx.arc(w * 1.03, -h * 0.82 + armWaveR, 7.5, Math.PI * 1.9, Math.PI * 0.85, true);
    ctx.arc(w * 0.91, -h * 0.74 + armWaveR, 6.5, Math.PI * 2.0, Math.PI * 0.8, true);
    ctx.bezierCurveTo(w * 0.86, -h * 0.60 + armWaveR * 0.6, w * 0.72, -h * 0.52, w * 0.52, -h * 0.48);
    ctx.closePath();
    ctx.fill();

    // 3. 메인 점액 몸체
    const bodyGrad = ctx.createRadialGradient(-w * 0.22 + sway * 0.5, -h * 0.75, h * 0.08, 0, -h * 0.45, Math.max(w, h) * 1.15);
    if (flash) {
      bodyGrad.addColorStop(0, '#ffffff');
      bodyGrad.addColorStop(1, '#bbf7d0');
    } else {
      bodyGrad.addColorStop(0, '#d9f99d');
      bodyGrad.addColorStop(0.32, '#4ade80');
      bodyGrad.addColorStop(0.72, '#059669');
      bodyGrad.addColorStop(1, '#0f766e');
    }

    const fold1 = Math.sin(t + 1.0) * 7;
    const fold2 = Math.cos(t + 1.5) * 8;

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(sway, -h);
    ctx.bezierCurveTo(w * 0.62 + sway, -h, w * 0.68, -h * 0.52, w * 0.76 + fold1, -h * 0.36);
    ctx.quadraticCurveTo(w * 0.95 + fold1, -h * 0.28, w * 0.88 + fold2, -h * 0.18);
    ctx.quadraticCurveTo(w * 1.18 + fold2, -h * 0.10, w * 1.12, 0);
    ctx.quadraticCurveTo(w * 0.4, 8, 0, 3);
    ctx.quadraticCurveTo(-w * 0.5, 9, -w * 1.15, 0);
    ctx.quadraticCurveTo(-w * 1.12 - fold2, -h * 0.12, -w * 0.88 - fold2, -h * 0.20);
    ctx.quadraticCurveTo(-w * 0.94 - fold1, -h * 0.30, -w * 0.74 - fold1, -h * 0.38);
    ctx.bezierCurveTo(-w * 0.66, -h * 0.54, -w * 0.62 + sway, -h, sway, -h);
    ctx.closePath();
    ctx.fill();

    // 4. 부드럽게 출렁이는 3개의 연속 베지어 물결 곡선
    if (!flash) {
      ctx.lineCap = 'round';
      const drawSmoothJellyCurve = (yRatio, widthRatio, amp, speed, phase, lineWidth, alpha) => {
        const yBase = -h * yRatio;
        const halfW = w * widthRatio;
        const cx = sway * (0.45 - yRatio * 0.2);

        const w1 = Math.sin(t * speed + phase) * amp;
        const w2 = Math.cos(t * speed * 1.15 + phase + 1.2) * amp * 1.15;
        const w3 = Math.sin(t * speed * 0.9 + phase + 2.4) * amp;

        const startX = -halfW + cx;
        const midX = cx;
        const endX = halfW + cx;

        ctx.strokeStyle = `rgba(6, 78, 59, ${alpha})`;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.moveTo(startX, yBase + w1 * 0.5);
        ctx.bezierCurveTo(
          startX + halfW * 0.35, yBase - w1,
          midX - halfW * 0.35, yBase + w2,
          midX, yBase + w2 * 0.4
        );
        ctx.bezierCurveTo(
          midX + halfW * 0.35, yBase - w2 * 0.8,
          endX - halfW * 0.35, yBase + w3,
          endX, yBase + w3 * 0.5
        );
        ctx.stroke();

        ctx.strokeStyle = `rgba(167, 243, 208, ${alpha * 0.7})`;
        ctx.lineWidth = lineWidth * 0.55;
        ctx.beginPath();
        ctx.moveTo(startX + 2, yBase + w1 * 0.5 - 3);
        ctx.bezierCurveTo(
          startX + halfW * 0.35, yBase - w1 - 3.5,
          midX - halfW * 0.35, yBase + w2 - 3.5,
          midX, yBase + w2 * 0.4 - 3
        );
        ctx.bezierCurveTo(
          midX + halfW * 0.35, yBase - w2 * 0.8 - 3.5,
          endX - halfW * 0.35, yBase + w3 - 3.5,
          endX - 2, yBase + w3 * 0.5 - 3
        );
        ctx.stroke();
      };

      drawSmoothJellyCurve(0.32, 0.58, 6.5, 1.4, 0.0, 3.6, 0.45);
      drawSmoothJellyCurve(0.20, 0.74, 8.0, 1.25, 1.6, 4.2, 0.50);
      drawSmoothJellyCurve(0.09, 0.90, 9.5, 1.1, 3.2, 4.8, 0.55);
    }

    // 5. 녹아내리는 눈과 입
    const fx = sway * 0.75;
    const fy = -h * 0.56;
    const meltStretch = 1 + Math.sin(t * 1.5) * 0.12;

    ctx.fillStyle = flash ? '#94a3b8' : '#27272a';
    ctx.beginPath();
    ctx.ellipse(fx - w * 0.24, fy, 7, 15 * meltStretch, -0.08, 0, Math.PI * 2);
    ctx.ellipse(fx - w * 0.12, fy - 2, 4, 11 * meltStretch, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + w * 0.12, fy - 3, 4.5, 9 * meltStretch, 0.05, 0, Math.PI * 2);
    ctx.ellipse(fx + w * 0.22, fy - 2, 4.5, 10 * meltStretch, 0.08, 0, Math.PI * 2);
    ctx.ellipse(fx + w * 0.31, fy, 3.5, 8 * meltStretch, 0.12, 0, Math.PI * 2);
    ctx.fill();

    const mouthY = fy + h * 0.22;
    ctx.beginPath();
    ctx.moveTo(fx - w * 0.34, mouthY - 6);
    ctx.quadraticCurveTo(fx - w * 0.18, mouthY - 14, fx - 4, mouthY - 6);
    ctx.lineTo(fx - 4, mouthY + 14 * meltStretch);
    ctx.quadraticCurveTo(fx - w * 0.20, mouthY + 18 * meltStretch, fx - w * 0.34, mouthY + 8 * meltStretch);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(fx + 5, mouthY - 7);
    ctx.quadraticCurveTo(fx + w * 0.20, mouthY - 15, fx + w * 0.35, mouthY - 5);
    ctx.lineTo(fx + w * 0.33, mouthY + 11 * meltStretch);
    ctx.quadraticCurveTo(fx + w * 0.18, mouthY + 19 * meltStretch, fx + 5, mouthY + 13 * meltStretch);
    ctx.closePath();
    ctx.fill();

    if (!flash) {
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.ellipse(fx - w * 0.22, mouthY - 6, 3, 7 * meltStretch, 0, 0, Math.PI * 2);
      ctx.ellipse(fx - w * 0.12, mouthY - 7, 2.5, 6 * meltStretch, 0, 0, Math.PI * 2);
      ctx.ellipse(fx + w * 0.16, mouthY - 7, 3, 8 * meltStretch, 0, 0, Math.PI * 2);
      ctx.ellipse(fx + w * 0.26, mouthY - 6, 2.5, 6 * meltStretch, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. 머리 위 형광 물광 하이라이트
    if (!flash) {
      ctx.save();
      ctx.translate(-w * 0.18 + sway * 0.85, -h * 0.84);
      ctx.rotate(-0.35);
      ctx.fillStyle = 'rgba(254, 249, 195, 0.65)';
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.24, h * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const sparkleX = w * 0.08 + sway * 0.9;
      const sparkleY = -h * 0.78;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(sparkleX, sparkleY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  
  } else if (e.type === 'boss') {
    const hover = Math.sin(e.animPhase * 0.5) * 4, wingFlap = Math.sin(e.animPhase * 0.7) * 10;
    ctx.save(); ctx.rotate(e.animPhase * 0.15);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.arc(0, 0, e.radius + 14, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    const hex = Array.from({ length: 6 }, (_, k) => [Math.cos((k * Math.PI) / 3) * (e.radius + 12), Math.sin((k * Math.PI) / 3) * (e.radius + 12)]);
    drawPoly(hex, null, 'rgba(239, 68, 68, 0.55)', 2);
    ctx.restore();
    ctx.translate(0, hover);
    for (const dir of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : '#450a0a'; ctx.strokeStyle = flash ? '#fff' : '#ef4444'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(dir * 12, -10); ctx.quadraticCurveTo(dir * 42, -46 + wingFlap, dir * 64, -22 + wingFlap);
      ctx.lineTo(dir * 50, -2 + wingFlap * 0.6); ctx.lineTo(dir * 58, 14 + wingFlap * 0.3); ctx.lineTo(dir * 34, 12); ctx.lineTo(dir * 16, 22);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    drawPoly([[-24, 10], [-28, 36], [-10, 28], [0, 40], [10, 28], [28, 36], [24, 10]], flash ? '#fff' : '#1e1b4b');
    drawPoly([[-34, -14], [-14, -26], [14, -26], [34, -14], [22, 18], [0, 26], [-22, 18]], flash ? '#fff' : '#7f1d1d', flash ? '#fff' : '#f59e0b', 2.5);
    for (const dir of [-1, 1]) drawPoly([[dir * 16, -22], [dir * 42, -32], [dir * 36, -8], [dir * 20, -10]], flash ? '#fff' : '#312e81');
    drawPoly([[0, -10], [9, 2], [0, 14], [-9, 2]], '#fef08a');
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, 2, 4, 0, Math.PI * 2); ctx.fill();
    drawPoly([[-14, -20], [-10, -40], [0, -34], [10, -40], [14, -20], [0, -12]], flash ? '#fff' : '#18181b');
    ctx.fillStyle = flash ? '#fff' : '#facc15';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 10, -34); ctx.quadraticCurveTo(dir * 28, -56, dir * 18, -64); ctx.quadraticCurveTo(dir * 18, -46, dir * 6, -37); ctx.closePath(); ctx.fill();
    }
    drawPoly([[-10, -27], [-3, -24], [-8, -21]], '#fef08a');
    drawPoly([[10, -27], [3, -24], [8, -21]], '#fef08a');
    const handBob = Math.sin(e.animPhase * 0.9) * 5;
    for (const dir of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : '#991b1b'; ctx.beginPath(); ctx.arc(dir * 38, 6 + handBob * dir, 9, 0, Math.PI * 2); ctx.fill();
      drawPoly([[dir * 34, 12 + handBob * dir], [dir * 40, 24 + handBob * dir], [dir * 45, 11 + handBob * dir]], '#facc15', null, 0, false);
    }
  } else if (e.type === 'slime') {
    const squash = Math.sin(e.animPhase) * 0.18;
    ctx.scale(1 + squash, 1 - squash);
    ctx.fillStyle = flash ? '#fff' : '#22c55e';
    ctx.beginPath(); ctx.arc(0, 0, e.radius, Math.PI, 0); ctx.bezierCurveTo(e.radius, e.radius * 0.8, -e.radius, e.radius * 0.8, -e.radius, 0); ctx.fill();
    ctx.fillStyle = '#052e16'; ctx.beginPath(); ctx.arc(-5, -2, 2.5, 0, Math.PI * 2); ctx.arc(5, -2, 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === 'bat') {
    const flap = Math.sin(e.animPhase) * 8;
    ctx.fillStyle = flash ? '#fff' : '#9333ea';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 4, 0); ctx.quadraticCurveTo(dir * 16, -12 + flap, dir * 22, 2 + flap); ctx.lineTo(dir * 8, 5); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f43f5e'; ctx.fillRect(-4, -2, 2.5, 2.5); ctx.fillRect(1.5, -2, 2.5, 2.5);
  } else if (e.type === 'skeleton') {
    ctx.translate(0, Math.sin(e.animPhase * 0.9) * 3);
    drawPoly([[0, -14], [-14, 14], [-6, 10], [0, 16], [6, 10], [14, 14]], flash ? '#fff' : '#3b0764', flash ? '#fff' : '#a855f7', 1.5);
    ctx.fillStyle = flash ? '#fff' : '#581c87';
    ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(-8, -22, 2, -26); ctx.quadraticCurveTo(10, -18, 10, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(0, -7, 6.2, 0, Math.PI * 2); ctx.fill();
    drawPoly([[-4, -8], [-1, -6.5], [-3.5, -5.5]], '#f43f5e');
    drawPoly([[4, -8], [1, -6.5], [3.5, -5.5]], '#f43f5e');
    const staffY = Math.sin(e.animPhase * 1.4) * 2;
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(13, 12 + staffY); ctx.lineTo(15, -12 + staffY); ctx.stroke();
    ctx.fillStyle = 'rgba(244, 63, 94, 0.4)'; ctx.beginPath(); ctx.arc(15, -14 + staffY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(15, -14 + staffY, 3.2, 0, Math.PI * 2); ctx.fill();

  } else if (e.type === 'spider') {
    const bodyCol = flash ? '#ffffff' : '#1e1b4b';
    const markCol = flash ? '#ffffff' : '#84cc16'; // 등 위의 형광 연두색 독 무늬
    const wiggle = Math.sin(e.animPhase * 2.5) * 4;

    // 1. 좌우 4쌍(총 8개)의 꺾인 거미 다리 (이동 시 파닥거림)
    ctx.strokeStyle = flash ? '#ffffff' : '#312e81';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const legY = -10 + i * 6.5;
      const step = (i % 2 === 0 ? wiggle : -wiggle);
      // 오른쪽 다리
      ctx.beginPath();
      ctx.moveTo(0, legY * 0.4);
      ctx.lineTo(22, legY - 5 + step);
      ctx.lineTo(29, legY + 7 + step);
      ctx.stroke();
      // 왼쪽 다리
      ctx.beginPath();
      ctx.moveTo(0, legY * 0.4);
      ctx.lineTo(-22, legY - 5 - step);
      ctx.lineTo(-29, legY + 7 - step);
      ctx.stroke();
    }

    // 2. 거미 배(뒷몸통) & 등 위의 독 무늬
    ctx.fillStyle = bodyCol;
    ctx.beginPath(); ctx.ellipse(0, -4, 14, 16, 0, 0, Math.PI * 2); ctx.fill();
    drawPoly([[0, -11], [6, -4], [0, 3], [-6, -4]], markCol);

    // 3. 거미 머리(앞몸통) & 붉은 눈 4개
    ctx.fillStyle = bodyCol;
    ctx.beginPath(); ctx.arc(0, 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-3.5, 14, 1.8, 0, Math.PI * 2); ctx.arc(3.5, 14, 1.8, 0, Math.PI * 2);
    ctx.arc(-6, 12, 1.3, 0, Math.PI * 2); ctx.arc(6, 12, 1.3, 0, Math.PI * 2);
    ctx.fill();



  } else if (e.type === 'golem') {
    // 발밑 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath(); ctx.ellipse(0, 22, 22, 8, 0, 0, Math.PI * 2); ctx.fill();

    const walkY = Math.sin(e.animPhase * 0.6) * 2.5;
    ctx.translate(0, walkY);

    // 거대한 바위 팔 (좌우)
    const armSwing = Math.sin(e.animPhase * 0.6) * 3;
    drawPoly([[-26, -6 - armSwing], [-18, -14 - armSwing], [-16, 14 - armSwing], [-25, 16 - armSwing]], flash ? '#fff' : '#78350f');
    drawPoly([[26, -6 + armSwing], [18, -14 + armSwing], [16, 14 + armSwing], [25, 16 + armSwing]], flash ? '#fff' : '#78350f');

    // 울퉁불퉁한 흙·바위 몸통
    drawPoly([[-16, -22], [0, -26], [16, -22], [21, -4], [17, 18], [0, 22], [-17, 18], [-21, -4]], flash ? '#fff' : '#92400e');
    // 바위 밝은 면 입체감
    drawPoly([[-12, -18], [0, -21], [12, -18], [14, -4], [-14, -4]], flash ? '#fff' : '#b45309');

    // 이모지 석상처럼 굵은 눈썹과 빛나는 황금 눈·코어
    if (!flash) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-12, -12, 24, 4); // 굵은 눈썹 바위
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-9, -7, 6, 4);   // 왼쪽 황금 눈
      ctx.fillRect(3, -7, 6, 4);    // 오른쪽 황금 눈
      // 가슴 황금 룬 코어
      drawPoly([[0, 1], [6, 7], [0, 13], [-6, 7]], '#fbbf24');
    }

  } else if (e.type === 'ghost') {
    // 발밑 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath(); ctx.ellipse(0, 26, 18, 6, 0, 0, Math.PI * 2); ctx.fill();

    const floatY = Math.sin(e.animPhase * 0.8) * 5;
    const tailWave = Math.sin(e.animPhase * 1.4) * 4;
    ctx.translate(0, floatY);

    // 유령 몸체 (둥근 머리 + 물결치는 꼬리 자락)
    ctx.fillStyle = flash ? '#ffffff' : 'rgba(224, 242, 254, 0.92)';
    ctx.beginPath();
    ctx.arc(0, -6, 20, Math.PI, 0, false);
    ctx.lineTo(22, 16);
    ctx.lineTo(13 + tailWave * 0.5, 11);
    ctx.lineTo(5, 19 - tailWave * 0.5);
    ctx.lineTo(-4, 11);
    ctx.lineTo(-13 - tailWave * 0.5, 19);
    ctx.lineTo(-22, 15);
    ctx.closePath();
    ctx.fill();

    // 양옆 작은 유령 팔
    ctx.beginPath();
    ctx.ellipse(-22, 2, 6, 4, -0.4, 0, Math.PI * 2);
    ctx.ellipse(22, 2, 6, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();

    if (!flash) {
      // 왕유령 금빛 왕관
      drawPoly([[-10, -23], [-12, -33], [-4, -27], [0, -35], [4, -27], [12, -33], [10, -23]], '#fbbf24');
      // 루비 보석 장식 (왕관 중앙)
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(0, -26, 2.2, 0, Math.PI * 2); ctx.fill();

      // 강렬한 루비 붉은 눈과 웃는 입
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(-7, -7, 3.2, 0, Math.PI * 2);
      ctx.arc(7, -7, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -1, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

  } else if (e.type === 'dokkaebi') {
    const hover = Math.sin(e.animPhase * 0.8) * 3;
    ctx.save();
    ctx.translate(0, hover);
    ctx.scale(0.7, 0.7); // 기존 대비 30% 축소

    // 1. 뒤쪽 풍성한 청회색 갈기 머리카락 (머리 위 갈기 + 양옆 구렛나루 수염)
    drawPoly([
      [-26, -24], [-34, -36], [-18, -35], [-10, -42], [2, -35],
      [14, -41], [24, -34], [35, -36], [30, -22],
      [38, -10], [37, 12], [28, 36], [20, 24],
      [-20, 24], [-28, 36], [-37, 12], [-38, -10], [-35, -20]
    ], flash ? '#ffffff' : '#37474f', '#263238', 1.8);

    // 2. 갈기 양옆 뾰족한 붉은 도깨비 귀
    drawPoly([[-27, -14], [-36, -22], [-33, -2], [-26, 4]], flash ? '#ffffff' : '#e53935');
    drawPoly([[27, -14], [36, -22], [33, -2], [26, 4]], flash ? '#ffffff' : '#e53935');
    if (!flash) {
      drawPoly([[-28, -11], [-33, -16], [-31, -4]], '#8e1919');
      drawPoly([[28, -11], [33, -16], [31, -4]], '#8e1919');
    }

    // 3. 다홍빛 도깨비 얼굴 윤곽
    ctx.fillStyle = flash ? '#ffffff' : '#ef5350';
    ctx.strokeStyle = flash ? '#ffffff' : '#b71c1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -18);
    ctx.quadraticCurveTo(0, -25, 24, -18);
    ctx.bezierCurveTo(30, -2, 29, 24, 14, 32);
    ctx.quadraticCurveTo(0, 36, -14, 32);
    ctx.bezierCurveTo(-29, 24, -30, -2, -24, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. 안쪽으로 살짝 휘어진 황금 뿔 2개
    ctx.save();
    ctx.fillStyle = flash ? '#ffffff' : '#fdd835';
    ctx.strokeStyle = flash ? '#ffffff' : '#f57f17';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-21, -15);
    ctx.quadraticCurveTo(-25, -29, -20, -40);
    ctx.quadraticCurveTo(-13, -27, -12, -16);
    ctx.quadraticCurveTo(-16.5, -13, -21, -15);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(21, -15);
    ctx.quadraticCurveTo(25, -29, 20, -40);
    ctx.quadraticCurveTo(13, -27, 12, -16);
    ctx.quadraticCurveTo(16.5, -13, 21, -15);
    ctx.fill(); ctx.stroke();
    ctx.restore();

    if (!flash) {
      // 5. 짙은 적갈색 눈두덩이 + 연노랑 눈 + 검은 눈동자
      ctx.fillStyle = '#9a1b1b';
      ctx.beginPath();
      ctx.ellipse(-12, -4, 8.5, 9.5, -0.1, 0, Math.PI * 2);
      ctx.ellipse(12, -4, 8.5, 9.5, 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff9c4';
      ctx.beginPath();
      ctx.arc(-11.5, -3.5, 6, 0, Math.PI * 2);
      ctx.arc(11.5, -3.5, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#263238';
      ctx.beginPath();
      ctx.arc(-11, -3.5, 2.7, 0, Math.PI * 2);
      ctx.arc(11, -3.5, 2.7, 0, Math.PI * 2);
      ctx.fill();

      // 6. 양 볼의 살구빛 볼터치
      ctx.fillStyle = 'rgba(255, 167, 138, 0.7)';
      ctx.beginPath();
      ctx.ellipse(-19, 9, 5.5, 3.2, 0.15, 0, Math.PI * 2);
      ctx.ellipse(19, 9, 5.5, 3.2, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // 7. 도톰한 주먹코
      ctx.fillStyle = '#d32f2f';
      ctx.beginPath();
      ctx.arc(0, 6, 4.2, 0, Math.PI * 2);
      ctx.arc(-4.2, 7.5, 2.8, 0, Math.PI * 2);
      ctx.arc(4.2, 7.5, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // 8. 입술 테두리 & 크게 벌린 입안
      ctx.fillStyle = '#9a1b1b';
      ctx.beginPath();
      ctx.moveTo(-20, 13);
      ctx.quadraticCurveTo(0, 17, 20, 13);
      ctx.bezierCurveTo(18, 28, -18, 28, -20, 13);
      ctx.fill();

      ctx.fillStyle = '#3e1212';
      ctx.beginPath();
      ctx.moveTo(-16, 15);
      ctx.quadraticCurveTo(0, 18, 16, 15);
      ctx.bezierCurveTo(14, 25, -14, 25, -16, 15);
      ctx.fill();

      // 9. 위아래 이빨과 뾰족한 송곳니
      ctx.fillStyle = '#fff9c4';
      drawPoly([[-13, 15.5], [-10.5, 21.5], [-8, 16]], '#fff9c4');
      drawPoly([[13, 15.5], [10.5, 21.5], [8, 16]], '#fff9c4');
      ctx.fillRect(-6, 16.2, 4.5, 3);
      ctx.fillRect(1.5, 16.2, 4.5, 3);
      drawPoly([[-10, 23], [-8, 18.5], [-6, 23]], '#fff9c4');
      drawPoly([[10, 23], [8, 18.5], [6, 23]], '#fff9c4');
      ctx.fillRect(-4, 20.5, 3.5, 2.8);
      ctx.fillRect(0.5, 20.5, 3.5, 2.8);
    }
    ctx.restore();
  } else if (e.type === 'orangeMushroom') {
    const hopCycle = Math.abs(Math.sin(e.animPhase * 1.6));
    const jumpY = -hopCycle * 16;
    const stretch = hopCycle > 0.15 ? 0.12 : -0.14;

    ctx.save();
    ctx.translate(0, jumpY);
    ctx.scale(1 - stretch * 0.7, 1 + stretch);

    if (mushmomImg.complete && mushmomImg.naturalWidth > 0) {
      if (flash) ctx.filter = 'brightness(3)';
      const drawSize = 40;
      ctx.drawImage(mushmomImg, -drawSize / 2, -drawSize * 0.65, drawSize, drawSize);
    }
    ctx.restore();
  }

  if (e.hp < e.maxHp) {
    const barW = e.radius * 1.8, barY = e.isBoss ? -e.radius - 26 : -e.radius - 14, barH = e.isBoss ? 7 : 4;
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(-barW / 2, barY, barW, barH);
    ctx.fillStyle = e.isBoss ? '#facc15' : '#ef4444'; ctx.fillRect(-barW / 2, barY, barW * Math.max(0, e.hp / e.maxHp), barH);
  }
  ctx.restore();
}
