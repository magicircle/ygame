// ==========================================
// 💎 몬스터별 경험치(XP) 일괄 설정표
// (여기 숫자만 바꾸면 게임 전체에 바로 반영됩니다)
// ==========================================
const ENEMY_XP = {
  slime: 3, // 슬라임 (기본)
  bat: 4, // 흡혈 박쥐 (스웜)
  orangeMushroom: 6, // 주황버섯 (새끼 적군: Lv.2~)
  wingSlime: 8, // 날개 슬라임 (새끼 아종: Lv.4~) <-- 추가
  skeleton: 10, // 해골 마법사 (Lv.5~)
  pumpkin: 12, // 꼬마 호박 마왕
  spider: 14, // 맹독 거미 (돌격형: Lv.7~, 보라색 보석 공유)
  golem: 30, // 골렘 (Lv.10~)
  ghost: 40, // 왕유령 (Lv.15~)
  dokkaebi: 80, // 도깨비 (Lv.20~)
  boss: 100, // 어비스 데몬 로드 (보스)
};

const WING_SLIME_PALETTES = [
  {
    // 핑크 베리
    aura: "rgba(244, 114, 182, 0.55)",
    wing: ["#fce7f3", "#f472b6", "#db2777"],
    body: ["#fbcfe8", "#ec4899", "#db2777", "#9d174d"],
    stroke: "#831843",
    spot: "rgba(251, 207, 232, 0.4)",
    orb: ["#fce7f3", "#f472b6", "#be185d"],
  },
  {
    // 스카이 블루
    aura: "rgba(56, 189, 248, 0.55)",
    wing: ["#e0f2fe", "#38bdf8", "#0284c7"],
    body: ["#bae6fd", "#0ea5e9", "#0284c7", "#075985"],
    stroke: "#0c4a6e",
    spot: "rgba(186, 230, 253, 0.4)",
    orb: ["#e0f2fe", "#38bdf8", "#0369a1"],
  },
  {
    // 퍼플 포도
    aura: "rgba(192, 132, 252, 0.55)",
    wing: ["#f3e8ff", "#c084fc", "#9333ea"],
    body: ["#e9d5ff", "#a855f7", "#9333ea", "#6b21a8"],
    stroke: "#581c87",
    spot: "rgba(233, 213, 255, 0.4)",
    orb: ["#f3e8ff", "#c084fc", "#7e22ce"],
  },
];

const mushmomImg = new Image();
mushmomImg.src = "mushroom_1f344.png"; // 👈 주황버섯 원래 파일명으로 복구

const kingSlimeImg = new Image();
kingSlimeImg.src = "k_slime.png"; // 👈 킹왕짱 슬라임 파일명으로 연결

function spawnEnemy(
  forceBoss = false,
  isKingBoss = false,
  isPumpkinBoss = false,
  isMushroomBoss = false,
  isBatBoss = false,
) {
  const angle = Math.random() * Math.PI * 2;
  const dist =
    Math.hypot(canvas.width / 2 / viewZoom, canvas.height / 2 / viewZoom) + 80;

  const scale = 1 + (player.level - 1) * 0.5;
  const r = Math.random();

  let monster = {
    x: player.x + Math.cos(angle) * dist,
    y: player.y + Math.sin(angle) * dist,
    isBoss: false,
    isKingBoss: false,
    hitFlash: 0,
    squash: 0,
    animPhase: Math.random() * Math.PI * 2,
    attackTimer: 4.0,
  };
  if (isKingBoss) {
    Object.assign(monster, {
      type: "kingBoss",
      isBoss: true,
      isKingBoss: true,
      radius: 32,
      speed: 40,
      hp: 1050 * scale,
      maxHp: 1050 * scale,
      xpValue: 0,
      damage: 38,
    });
    spawnFloatingText(
      player.x,
      player.y - 75,
      "👑 킹왕짱 슬라임 보스 출현! (경험치 15% 왕보석) 👑",
      "#4ade80",
      true,
    );
    screenShake = 16;
  } else if (isPumpkinBoss) {
    Object.assign(monster, {
      type: "pumpkinBoss",
      isBoss: true,
      isKingBoss: true,
      radius: 32,
      speed: 52,
      hp: 1050 * scale,
      maxHp: 1050 * scale,
      xpValue: 0,
      damage: 34,
    });
    spawnFloatingText(
      player.x,
      player.y - 75,
      "🎃 호박 마왕 보스 출현! (경험치 15% 왕보석) 🎃",
      "#fb923c",
      true,
    );
    screenShake = 16;

    // 2) else if (isPumpkinBoss) { ... screenShake = 16; } 바로 뒤에 추가
  } else if (isMushroomBoss) {
    Object.assign(monster, {
      type: "mushroomBoss",
      isBoss: true,
      isKingBoss: true, // 처치 시 15% 왕보석 드롭 공유
      radius: 34,
      speed: 48,
      hp: 1050 * scale,
      maxHp: 1050 * scale,
      xpValue: 0,
      damage: 34,
    });
    spawnFloatingText(
      player.x,
      player.y - 75,
      "🍄 대왕 꿀렁 버섯 출현! (경험치 15% 왕보석) 🍄",
      "#f87171",
      true,
    );
    screenShake = 16;
  } else if (isBatBoss) {
    Object.assign(monster, {
      type: "batBoss",
      isBoss: true,
      isKingBoss: true, // 처치 시 15% 왕보석 드롭 공유
      radius: 32,
      speed: 68, // 다른 준보스보다 조금 더 날렵한 비행 속도
      hp: 1050 * scale,
      maxHp: 1050 * scale,
      xpValue: 0,
      damage: 34,
    });
    spawnFloatingText(
      player.x,
      player.y - 75,
      "🦇 흡혈 박쥐 대왕 출현! (경험치 15% 왕보석) 🦇",
      "#c084fc",
      true,
    );
    screenShake = 16;
  } else if (forceBoss) {

    Object.assign(monster, {
      type: "boss",
      isBoss: true,
      radius: 44,
      speed: 75,
      hp: 950 * scale,
      maxHp: 950 * scale,
      xpValue: ENEMY_XP.boss,
      damage: 30,
    });
    spawnFloatingText(
      player.x,
      player.y - 75,
      "⚠️ 어비스 데몬 로드 출현! ⚠️",
      "#facc15",
      true,
    );
    screenShake = 16;
  } else if (player.level >= 20 && r > 0.94)
    Object.assign(monster, {
      type: "dokkaebi",
      radius: 25,
      speed: 78,
      hp: 300 * scale,
      maxHp: 300 * scale,
      xpValue: ENEMY_XP.dokkaebi,
      damage: 34,
      attackTimer: 9.0,
    });
  else if (player.level >= 15 && r > 0.92)
    Object.assign(monster, {
      type: "ghost",
      radius: 32,
      speed: 74,
      hp: 200 * scale,
      maxHp: 200 * scale,
      xpValue: ENEMY_XP.ghost,
      damage: 28,
      attackTimer: 8.0,
    });
  else if (player.level >= 10 && r > 0.86)
    Object.assign(monster, {
      type: "golem",
      radius: 28,
      speed: 58,
      hp: 165 * scale,
      maxHp: 165 * scale,
      xpValue: ENEMY_XP.golem,
      damage: 22,
      attackTimer: 6.0,
    });
  else if (player.level >= 4 && r > 0.78) {
    const count = 3 + Math.floor(Math.random() * 3); // 3~5마리

    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 22 + Math.random() * 35;

      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,

        type: "pumpkin",

        isBoss: false,
        hitFlash: 0,
        squash: 0,
        animPhase: Math.random() * Math.PI * 2,

        attackTimer: 99.0,

        radius: 14,
        speed: 115,

        hp: 40 * scale,
        maxHp: 40 * scale,

        xpValue: ENEMY_XP.pumpkin,
        damage: 11,
      });
    }

    return count;
  } else if (player.level >= 7 && r > 0.81) {
    const count = 3 + Math.floor(Math.random() * 2); // 맹독 거미 3 ~ 4마리 무리 출현
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 24 + Math.random() * 35;
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: "spider",
        isBoss: false,
        hitFlash: 0,
        squash: 0,
        animPhase: Math.random() * Math.PI * 2,
        attackTimer: 99.0,
        radius: 20,
        speed: 115,
        hp: 90 * scale,
        maxHp: 90 * scale,
        xpValue: ENEMY_XP.spider,
        damage: 17,
      });
    }
    return count;
  } else if (player.level >= 2 && r > 0.76) {
    const count = 5 + Math.floor(Math.random() * 4); // 주황버섯 5 ~ 8마리 무리
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 20 + Math.random() * 35;
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: "orangeMushroom",
        isBoss: false,
        hitFlash: 0,
        squash: 0,
        animPhase: Math.random() * Math.PI * 2,
        attackTimer: 99.0,
        radius: 16,
        speed: 92,
        hp: 28 * scale,
        maxHp: 28 * scale,
        xpValue: ENEMY_XP.orangeMushroom,
        damage: 10,
      });
    }
    return count;
  } else if (player.level >= 4 && r > 0.72) {
    const count = 4 + Math.floor(Math.random() * 4); // 날개 슬라임 4 ~ 7마리 무리 출현
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 22 + Math.random() * 35;
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: "wingSlime",
        isBoss: false,
        hitFlash: 0,
        squash: 0,
        animPhase: Math.random() * Math.PI * 2,
        attackTimer: 99.0,
        colorIdx: Math.floor(Math.random() * WING_SLIME_PALETTES.length),
        radius: 14,
        speed: 94,
        hp: 34 * scale,
        maxHp: 34 * scale,
        xpValue: ENEMY_XP.wingSlime,
        damage: 11,
      });
    }
    return count;
  } else if (player.level >= 5 && r > 0.68) {
    const count = 3 + Math.floor(Math.random() * 3); // 해골 마법사 3 ~ 5마리 그룹
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 24 + Math.random() * 40;
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: "skeleton",
        isBoss: false,
        hitFlash: 0,
        squash: 0,
        animPhase: Math.random() * Math.PI * 2,
        attackTimer: 3.0 + Math.random() * 2.0, // 동시 사격 방지용 시차 적용
        radius: 16,
        speed: 88,
        hp: 38 * scale,
        maxHp: 38 * scale,
        xpValue: ENEMY_XP.skeleton,
        damage: 12,
      });
    }
    return count;
  } else {
    const count = 4 + Math.floor(Math.random() * 6); // 4 ~ 9마리 무리
    for (let i = 0; i < count; i++) {
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetDist = i === 0 ? 0 : 18 + Math.random() * 35; // 첫 마리 주변에 오밀조밀 배치
      enemies.push({
        x: monster.x + Math.cos(offsetAngle) * offsetDist,
        y: monster.y + Math.sin(offsetAngle) * offsetDist,
        type: "slime",
        isBoss: false,
        hitFlash: 0,
        squash: 0,
        animPhase: Math.random() * Math.PI * 2,
        attackTimer: 4.0,
        radius: 15,
        speed: 96,
        hp: 30 * scale,
        maxHp: 30 * scale,
        xpValue: ENEMY_XP.slime,
        damage: 12,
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
  const dist =
    Math.hypot(canvas.width / 2 / viewZoom, canvas.height / 2 / viewZoom) + 80;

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
      x,
      y,
      type: "bat",
      isBoss: false,
      hitFlash: 0,
      squash: 0,
      animPhase: Math.random() * Math.PI * 2,
      attackTimer: 4.0,
      radius: 12,
      speed,
      hp: 22 * scale,
      maxHp: 22 * scale,
      xpValue: ENEMY_XP.bat,
      damage: 10,
    });
  }
}

function getNearestEnemy(
  fromX = player.x,
  fromY = player.y,
  excludeSet = null,
  maxRange = Infinity,
) {
  let nearest = null,
    minDist = maxRange;
  for (const e of enemies) {
    if (e.hp <= 0 || (excludeSet && excludeSet.has(e))) continue;
    const d = Math.hypot(e.x - fromX, e.y - fromY);
    if (d < minDist) {
      minDist = d;
      nearest = e;
    }
  }
  return nearest;
}

// 영웅 기준 X축 ±1000, Y축 ±500(화면 내) 범위 안에서 부메랑과 가장 가까운 적 탐색
// 이미 조준·활성화된 구역(avoidPoints)을 피해 가장 밀집된 적 탐색
// 영웅 기준 X축 ±500, Y축 ±400(화면 내) 범위 안에서 부메랑과 가장 가까운 적 탐색
function getNearestEnemyInScreen(bx, by, excludeSet) {
  let best = null,
    minD = Infinity;
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    if (excludeSet && excludeSet.has(e)) continue;
    if (Math.abs(e.x - player.x) > 500 || Math.abs(e.y - player.y) > 400)
      continue;
    const d = Math.hypot(e.x - bx, e.y - by);
    if (d < minD) {
      minD = d;
      best = e;
    }
  }
  return best;
}

function getDensestEnemy(maxRange, clusterRadius, avoidPoints = []) {
  const candidates = enemies.filter(
    (e) =>
      e.hp > 0 &&
      Math.hypot(e.x - player.x, e.y - player.y) <= maxRange &&
      !avoidPoints.some((p) => Math.hypot(e.x - p.x, e.y - p.y) < p.r),
  );
  let best = null,
    maxCount = -1;
  for (const c of candidates) {
    const count = candidates.filter(
      (o) => Math.hypot(o.x - c.x, o.y - c.y) <= clusterRadius,
    ).length;
    if (count > maxCount) {
      maxCount = count;
      best = c;
    }
  }
  return best || getNearestEnemy(player.x, player.y, null, maxRange);
}

function drawMonster(e) {
  ctx.save();
  ctx.translate(e.x, e.y);

  if (
    e.type !== "kingBoss" &&
    e.type !== "wingSlime" &&
    e.type !== "pumpkinBoss" &&
    e.type !== "pumpkin" &&
    e.type !== "mushroomBoss" &&
    e.type !== "batBoss"
  ) {

    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.ellipse(
      0,
      e.radius * 0.85,
      e.radius * 0.85,
      e.radius * 0.35,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  if (e.squash > 0) ctx.scale(1 + e.squash, 1 - e.squash * 0.8);
  const flash = e.hitFlash > 0;

  if (e.type === "pumpkinBoss" || e.type === "pumpkin") {
    const t = e.animPhase * 1.4;
    const hoverY = Math.sin(t * 2) * 5;
    const facing = player.x >= e.x ? 1 : -1;
    const isCharging = e.dashState === "charge";
    const isDashing = e.dashState === "dash";
    const isStunned = e.dashState === "stun";

    ctx.save();

    if (e.type === "pumpkin") {
      ctx.scale(0.45, 0.45);
    }
      // 1. 발밑 그림자
      ctx.save();
      const shadowScale = 1 - Math.sin(t * 2) * 0.08;
      ctx.fillStyle = "rgba(15, 10, 25, 0.38)";
      ctx.beginPath();
      ctx.ellipse(0, 35, 38 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    
    ctx.translate(0, hoverY);

    if (isDashing && !flash) {
      ctx.shadowColor = "rgba(249, 115, 22, 0.85)";
      ctx.shadowBlur = 20;
    } else if (!flash) {
      ctx.shadowColor = "rgba(168, 85, 247, 0.45)";
      ctx.shadowBlur = 12;
    }

    // 2. 망토 사이로 보이는 통통한 호박 몸통 하단
    const bodyGrad = ctx.createRadialGradient(0, 14, 4, 0, 18, 24);
    bodyGrad.addColorStop(0, flash ? "#ffffff" : "#fb923c");
    bodyGrad.addColorStop(1, flash ? "#ffffff" : "#c2410c");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#431407";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 19, 16, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. 펄럭이는 검정/다크네이비 망토
    const cloakWave = Math.sin(t * 3.2) * 4 + (isDashing ? -8 : 0);
    const cloakGrad = ctx.createLinearGradient(0, -2, 0, 34);
    if (flash) {
      cloakGrad.addColorStop(0, "#ffffff");
      cloakGrad.addColorStop(1, "#e2e8f0");
    } else {
      cloakGrad.addColorStop(0, "#334155");
      cloakGrad.addColorStop(0.5, "#1e293b");
      cloakGrad.addColorStop(1, "#0f172a");
    }

    ctx.fillStyle = cloakGrad;
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";

    // 왼쪽 망토
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-28, 12, -36 - cloakWave * 0.5, 24 + cloakWave * 0.4);
    ctx.quadraticCurveTo(-24, 33, -14, 28);
    ctx.quadraticCurveTo(-8, 18, -4, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 오른쪽 망토
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.quadraticCurveTo(28, 12, 36 + cloakWave * 0.5, 24 + cloakWave * 0.4);
    ctx.quadraticCurveTo(24, 33, 14, 28);
    ctx.quadraticCurveTo(8, 18, 4, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 망토 깃(칼라) & 앞섶 끈 + 황금 브로치
    ctx.fillStyle = flash ? "#ffffff" : "#1e293b";
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.quadraticCurveTo(-14, 7, 0, 4);
    ctx.quadraticCurveTo(14, 7, 18, -2);
    ctx.quadraticCurveTo(12, -7, 0, -4);
    ctx.quadraticCurveTo(-12, -7, -18, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(-3, 14, -1, 22);
    ctx.stroke();

    ctx.fillStyle = "#d97706";
    ctx.beginPath();
    ctx.arc(0, 4, 3, 0, Math.PI * 2);
    ctx.fill();

    // 4. 둥글고 통통한 호박 머리
    ctx.save();
    if (isCharging) {
      ctx.translate(Math.sin(e.animPhase * 45) * 2.5, 0);
    } else if (isStunned) {
      ctx.rotate(Math.sin(t * 5) * 0.14);
    }

    const headGrad = ctx.createRadialGradient(-6, -16, 4, 0, -10, 26);
    if (flash) {
      headGrad.addColorStop(0, "#ffffff");
      headGrad.addColorStop(1, "#ffedd5");
    } else {
      headGrad.addColorStop(0, "#fde047");
      headGrad.addColorStop(0.45, "#fb923c");
      headGrad.addColorStop(0.88, "#ea580c");
      headGrad.addColorStop(1, "#9a3412");
    }

    ctx.fillStyle = headGrad;
    ctx.strokeStyle = "#431407";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -11, 22, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.strokeStyle = "rgba(154, 52, 18, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, -11, 10, 16.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 5. 장난꾸러기 삼각형 눈 & 웃는 호박 입
    ctx.shadowBlur = 0;
    ctx.fillStyle = isCharging || isDashing ? "#fef08a" : "#291509";

    ctx.beginPath();
    ctx.moveTo(-11, -13);
    ctx.lineTo(-4, -18);
    ctx.lineTo(-4, -11);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(11, -13);
    ctx.lineTo(4, -18);
    ctx.lineTo(4, -11);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#291509";
    ctx.beginPath();
    ctx.moveTo(-13, -7);
    ctx.quadraticCurveTo(0, 3, 13, -7);
    ctx.quadraticCurveTo(10, -2, 6, -4);
    ctx.lineTo(4, -1);
    ctx.lineTo(1, -3);
    ctx.lineTo(-2, -1);
    ctx.lineTo(-5, -4);
    ctx.quadraticCurveTo(-10, -2, -13, -7);
    ctx.closePath();
    ctx.fill();

    // 6. 검정 마녀 모자 + 주황 띠 + 끝에 매달린 황금 링
    ctx.save();
    ctx.translate(0, -22);
    ctx.scale(facing, 1);

    ctx.fillStyle = flash ? "#ffffff" : "#1e293b";
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 8.5, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const ringSway = Math.sin(t * 2.5 - 0.6) * 4.5;
    const tipX = -15 + ringSway * 0.4;
    const tipY = -27;

    ctx.fillStyle = flash ? "#ffffff" : "#1e293b";
    ctx.beginPath();
    ctx.moveTo(-18, -1);
    ctx.quadraticCurveTo(-16, -24, -4, -31);
    ctx.quadraticCurveTo(4, -35, 10, -26);
    ctx.quadraticCurveTo(16, -15, 18, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-5, -30);
    ctx.quadraticCurveTo(-14, -34, tipX, tipY);
    ctx.quadraticCurveTo(-12, -23, -8, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = flash ? "#ffffff" : "#f97316";
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-17, -2);
    ctx.quadraticCurveTo(0, 2, 17, -2);
    ctx.lineTo(15, -8);
    ctx.quadraticCurveTo(0, -4, -15, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const ringX = tipX - 2 + ringSway;
    const ringY = tipY + 12;
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(ringX, ringY - 3.5);
    ctx.stroke();

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ringX, ringY, 3.8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore(); // 마녀 모자 종료
    ctx.restore(); // 호박 머리 종료

    // 7. 돌진 후 그로기(스턴) 상태일 때 머리 위 노란 별 3개
    if (isStunned) {
      for (let s = 0; s < 3; s++) {
        const starAng = t * 4 + (s * Math.PI * 2) / 3;
        const sx = Math.cos(starAng) * 18;
        const sy = -56 + Math.sin(starAng) * 5;
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#854d0e";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore(); // 전체 보스 종료
  } else if (e.type === "kingBoss") {
    const t = e.animPhase * 1.15;
    const jumpY =
      e.slamJumpY !== undefined ? e.slamJumpY : -Math.abs(Math.sin(t)) * 18;
    const squash =
      e.slamSquash !== undefined ? e.slamSquash : Math.cos(t * 2) * 0.065;
    const hop = Math.min(1, Math.abs(jumpY) / 22);
    const facing = player.x >= e.x ? -1 : 1; // 기본 왼쪽 바라봄, 오른쪽 이동 시 좌우 반전

    // 1. 발밑 그림자
    ctx.save();
    const shadowScale = 1 - hop * 0.22;
    ctx.fillStyle = "rgba(20, 40, 20, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 31, 48 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(0, jumpY);
    ctx.scale(facing, 1);

    // 은은한 연두빛 아우라
    if (!flash) {
      ctx.shadowColor = "rgba(134, 239, 172, 0.7)";
      ctx.shadowBlur = 15;
    }

    // 2. 양쪽 날개 손 (부드러운 사인파 날개짓)
    const drawSoftWing = (x, y, dir, baseAngle) => {
      const flap = Math.sin(t * 3.2) * 0.28 + Math.sin(t * 6.4) * 0.04;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(baseAngle + dir * flap);
      ctx.scale(dir, 1);

      const wGrad = ctx.createLinearGradient(0, -10, 28, 12);
      wGrad.addColorStop(0, flash ? "#ffffff" : "#ecfccb");
      wGrad.addColorStop(0.55, flash ? "#ffffff" : "#a3e635");
      wGrad.addColorStop(1, flash ? "#ffffff" : "#65a30d");

      ctx.fillStyle = wGrad;
      ctx.strokeStyle = "#3f6212";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.bezierCurveTo(10, -22, 27, -20, 26, -7);
      ctx.quadraticCurveTo(20, -4, 17, -4);
      ctx.quadraticCurveTo(27, -2, 25, 6);
      ctx.quadraticCurveTo(18, 7, 15, 6);
      ctx.quadraticCurveTo(22, 10, 18, 15);
      ctx.quadraticCurveTo(8, 14, 0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        ctx.strokeStyle = "rgba(63, 98, 18, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(6, -1);
        ctx.quadraticCurveTo(13, -3, 17, -4);
        ctx.moveTo(5, 4);
        ctx.quadraticCurveTo(11, 4, 15, 6);
        ctx.stroke();
      }
      ctx.restore();
    };

    // 뒤쪽 날개 손
    drawSoftWing(-36, 1, -1, 0.12);

    // 3. 납작하고 탱글탱글한 반투명 젤리 몸통
    ctx.save();
    ctx.scale(1.06 + squash, 0.82 - squash);

    const bodyGrad = ctx.createRadialGradient(-8, -10, 8, 0, 4, 52);
    if (flash) {
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(1, "#dcfce7");
    } else {
      bodyGrad.addColorStop(0, "#d9f99d");
      bodyGrad.addColorStop(0.5, "#65a30d");
      bodyGrad.addColorStop(0.88, "#22c55e");
      bodyGrad.addColorStop(1, "#166534");
    }

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#365314";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.bezierCurveTo(15, -28, 46, -10, 45, 16);
    ctx.bezierCurveTo(44, 35, 22, 39, 0, 39);
    ctx.bezierCurveTo(-22, 39, -44, 35, -45, 16);
    ctx.bezierCurveTo(-46, -10, -15, -28, 0, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    // 젤리 하이라이트 & 반점
    if (!flash) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.ellipse(-25, 2, 5.5, 15, 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(217, 249, 157, 0.35)";
      ctx.beginPath();
      ctx.arc(21, -8, 6, 0, Math.PI * 2);
      ctx.arc(27, 4, 4, 0, Math.PI * 2);
      ctx.arc(19, 16, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(187, 247, 208, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 29, 28, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // 몸통 스케일 종료

    // 4. 얼굴 표정 (발그레 볼 + ω 입 + 반짝이 별 눈)
    ctx.fillStyle = "rgba(244, 114, 182, 0.65)";
    ctx.beginPath();
    ctx.ellipse(-26, 9, 6.5, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(10, 9, 6.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawStarEye = (ex, ey) => {
      ctx.fillStyle = "#292524";
      ctx.beginPath();
      ctx.ellipse(ex, ey, 6.2, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();

      const pulse = 1 + Math.sin(t * 4) * 0.14;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(0, 0, 5.2, 0);
      ctx.quadraticCurveTo(0, 0, 0, 6);
      ctx.quadraticCurveTo(0, 0, -5.2, 0);
      ctx.quadraticCurveTo(0, 0, 0, -6);
      ctx.fill();
      ctx.restore();
    };
    drawStarEye(-18, 2);
    drawStarEye(-1, 2);

    // 뾰루퉁 눈썹
    ctx.strokeStyle = "#1c1917";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-23, -7);
    ctx.lineTo(-14, -4);
    ctx.moveTo(4, -7);
    ctx.lineTo(-5, -4);
    ctx.stroke();

    // ω 모양 입
    ctx.beginPath();
    ctx.moveTo(-14.5, 9);
    ctx.quadraticCurveTo(-11.5, 13, -8.5, 9.5);
    ctx.quadraticCurveTo(-5.5, 13, -2.5, 9);
    ctx.stroke();

    // 5. 앞쪽 날개 손
    drawSoftWing(36, 2, 1, -0.12);

    // 6. 머리 뒤쪽에 떠서 살랑이는 작은 방울 하나 (줄기 없음)
    const orbBobX = Math.sin(t * 1.8 - 0.7) * 3.5;
    const orbBobY = Math.cos(t * 2.1 - 1.0) * 4.5;
    const orbX = 28 + orbBobX;
    const orbY = -28 + orbBobY;

    const orbGrad = ctx.createRadialGradient(
      orbX - 2.5,
      orbY - 2.5,
      1,
      orbX,
      orbY,
      7.5,
    );
    orbGrad.addColorStop(0, "#fef9c3");
    orbGrad.addColorStop(0.55, "#84cc16");
    orbGrad.addColorStop(1, "#15803d");
    ctx.fillStyle = orbGrad;
    ctx.strokeStyle = "#365314";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.beginPath();
    ctx.arc(orbX - 2.2, orbY - 2.2, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // 7. 나뭇잎 두 개를 끼운 끈 모자 (점프 반동으로 살짝 들썩임)
    const hatBob = Math.sin(t * 2 - 0.45) * 2.2;
    const leafSway = Math.sin(t * 2.6 - 0.8) * 0.14;

    ctx.save();
    ctx.translate(-3, -23 + hatBob);
    ctx.rotate(-0.08);

    // 모자 챙 (뒤쪽 반원)
    ctx.fillStyle = "#d97706";
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 27, 7.5, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 모자 윗부분 (크라운)
    const hatGrad = ctx.createLinearGradient(-14, -18, 14, 2);
    hatGrad.addColorStop(0, "#fde68a");
    hatGrad.addColorStop(0.6, "#f59e0b");
    hatGrad.addColorStop(1, "#b45309");
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.moveTo(-16, 1);
    ctx.quadraticCurveTo(-15, -18, 0, -18);
    ctx.quadraticCurveTo(15, -18, 16, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 모자 챙 (앞쪽 반원)
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.ellipse(0, 2, 27, 7.5, 0, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // 모자 허리 끈 (붉은 리본 밴드 + 뒤로 살짝 날리는 끈 끝)
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, -4, 16.5, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // 끈 매듭과 날리는 두 가닥 끈
    const ribbonWave = Math.sin(t * 2.8 - 1.1) * 2.5;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(14, -1);
    ctx.quadraticCurveTo(21, 1 + ribbonWave, 25, 6 + ribbonWave);
    ctx.moveTo(14, -1);
    ctx.quadraticCurveTo(22, -3 + ribbonWave * 0.7, 27, 0 + ribbonWave);
    ctx.stroke();

    // 끈에 끼운 나뭇잎 두 개 (바람에 살랑살랑)
    const drawHatLeaf = (lx, ly, baseRot, scale) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(baseRot + leafSway);
      ctx.scale(scale, scale);

      const lGrad = ctx.createLinearGradient(0, 0, 16, -12);
      lGrad.addColorStop(0, "#bef264");
      lGrad.addColorStop(1, "#4d7c0f");
      ctx.fillStyle = lGrad;
      ctx.strokeStyle = "#365314";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(8, -12, 18, -10);
      ctx.quadraticCurveTo(13, 1, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 잎맥 선
      ctx.beginPath();
      ctx.moveTo(2, -1);
      ctx.quadraticCurveTo(9, -6, 14, -8);
      ctx.stroke();
      ctx.restore();
    };

    // 큰 나뭇잎 + 작은 나뭇잎 2장
    drawHatLeaf(11, -3, -0.35, 1.05);
    drawHatLeaf(12, -1, 0.25, 0.8);

    ctx.restore(); // 끈 모자 종료
    ctx.restore(); // 전체 보스 종료
  } else if (e.type === "wingSlime") {
    const pal = WING_SLIME_PALETTES[e.colorIdx || 0];
    const t = e.animPhase * 1.4;
    const hop = Math.abs(Math.sin(t));
    const jumpY = -hop * 12;
    const squash = Math.cos(t * 2) * 0.065;
    const facing = player.x >= e.x ? -1 : 1;

    ctx.save();
    ctx.scale(0.44, 0.44); // 기존 0.55에서 20% 축소

    // 1. 그림자
    ctx.save();
    const shadowScale = 1 - hop * 0.22;
    ctx.fillStyle = "rgba(20, 20, 30, 0.32)";
    ctx.beginPath();
    ctx.ellipse(0, 31, 46 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(0, jumpY);
    ctx.scale(facing, 1);

    if (!flash) {
      ctx.shadowColor = pal.aura;
      ctx.shadowBlur = 12;
    }

    // 2. 날개 손
    const drawMiniWing = (x, y, dir, baseAngle) => {
      const flap = Math.sin(t * 3.4) * 0.28 + Math.sin(t * 6.8) * 0.04;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(baseAngle + dir * flap);
      ctx.scale(dir, 1);

      const wGrad = ctx.createLinearGradient(0, -10, 28, 12);
      wGrad.addColorStop(0, flash ? "#ffffff" : pal.wing[0]);
      wGrad.addColorStop(0.55, flash ? "#ffffff" : pal.wing[1]);
      wGrad.addColorStop(1, flash ? "#ffffff" : pal.wing[2]);

      ctx.fillStyle = wGrad;
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.bezierCurveTo(10, -22, 27, -20, 26, -7);
      ctx.quadraticCurveTo(20, -4, 17, -4);
      ctx.quadraticCurveTo(27, -2, 25, 6);
      ctx.quadraticCurveTo(18, 7, 15, 6);
      ctx.quadraticCurveTo(22, 10, 18, 15);
      ctx.quadraticCurveTo(8, 14, 0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawMiniWing(-36, 1, -1, 0.12);

    // 3. 납작 젤리 몸통
    ctx.save();
    ctx.scale(1.06 + squash, 0.82 - squash);

    const bodyGrad = ctx.createRadialGradient(-8, -10, 8, 0, 4, 52);
    if (flash) {
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(1, "#f8fafc");
    } else {
      bodyGrad.addColorStop(0, pal.body[0]);
      bodyGrad.addColorStop(0.5, pal.body[1]);
      bodyGrad.addColorStop(0.88, pal.body[2]);
      bodyGrad.addColorStop(1, pal.body[3]);
    }

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.bezierCurveTo(15, -28, 46, -10, 45, 16);
    ctx.bezierCurveTo(44, 35, 22, 39, 0, 39);
    ctx.bezierCurveTo(-22, 39, -44, 35, -45, 16);
    ctx.bezierCurveTo(-46, -10, -15, -28, 0, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    if (!flash) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.ellipse(-25, 2, 5.5, 15, 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.spot;
      ctx.beginPath();
      ctx.arc(21, -8, 6, 0, Math.PI * 2);
      ctx.arc(27, 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. 얼굴 표정
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-26, 9, 6.5, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(10, 9, 6.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawMiniEye = (ex, ey) => {
      ctx.fillStyle = "#292524";
      ctx.beginPath();
      ctx.ellipse(ex, ey, 6.2, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(ex, ey - 5.5);
      ctx.quadraticCurveTo(ex, ey, ex + 4.8, ey);
      ctx.quadraticCurveTo(ex, ey, ex, ey + 5.5);
      ctx.quadraticCurveTo(ex, ey, ex - 4.8, ey);
      ctx.quadraticCurveTo(ex, ey, ex, ey - 5.5);
      ctx.fill();
    };
    drawMiniEye(-18, 2);
    drawMiniEye(-1, 2);

    ctx.strokeStyle = "#1c1917";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-23, -7);
    ctx.lineTo(-14, -4);
    ctx.moveTo(4, -7);
    ctx.lineTo(-5, -4);
    ctx.moveTo(-14.5, 9);
    ctx.quadraticCurveTo(-11.5, 13, -8.5, 9.5);
    ctx.quadraticCurveTo(-5.5, 13, -2.5, 9);
    ctx.stroke();

    // 5. 앞쪽 날개 손
    drawMiniWing(36, 2, 1, -0.12);

    // 6. 머리 위 새싹 나뭇잎 2장 + 뒤쪽 작은 방울 하나
    const leafSway = Math.sin(t * 2.8) * 0.16;
    const drawSprout = (rot, scale) => {
      ctx.save();
      ctx.translate(0, -35);
      ctx.rotate(rot + leafSway);
      ctx.scale(scale, scale);
      ctx.fillStyle = "#a3e635";
      ctx.strokeStyle = "#365314";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(8, -14, 18, -11);
      ctx.quadraticCurveTo(13, 1, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawSprout(-0.85, 0.9);
    drawSprout(-0.15, 1.05);

    const orbBobX = Math.sin(t * 2 - 0.7) * 3.5;
    const orbBobY = Math.cos(t * 2.3 - 1.0) * 4.5;
    const orbX = 28 + orbBobX;
    const orbY = -28 + orbBobY;

    const orbGrad = ctx.createRadialGradient(
      orbX - 2.5,
      orbY - 2.5,
      1,
      orbX,
      orbY,
      7.5,
    );
    orbGrad.addColorStop(0, pal.orb[0]);
    orbGrad.addColorStop(0.55, pal.orb[1]);
    orbGrad.addColorStop(1, pal.orb[2]);
    ctx.fillStyle = orbGrad;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  } else if (e.type === "slime") {
    const squash = Math.sin(e.animPhase) * 0.18;
    ctx.scale(1 + squash, 1 - squash);
    ctx.fillStyle = flash ? "#fff" : "#22c55e";
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, Math.PI, 0);
    ctx.bezierCurveTo(
      e.radius,
      e.radius * 0.8,
      -e.radius,
      e.radius * 0.8,
      -e.radius,
      0,
    );
    ctx.fill();
    ctx.fillStyle = "#052e16";
    ctx.beginPath();
    ctx.arc(-5, -2, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();

  } else if (e.type === "bat") {
    const flap = Math.sin(e.animPhase) * 8;
    ctx.fillStyle = flash ? "#fff" : "#9333ea";
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 4, 0);
      ctx.quadraticCurveTo(dir * 16, -12 + flap, dir * 22, 2 + flap);
      ctx.lineTo(dir * 8, 5);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(-4, -2, 2.5, 2.5);
    ctx.fillRect(1.5, -2, 2.5, 2.5);
  } else if (e.type === "batBoss") {
    const flap = Math.sin(e.animPhase * 0.85) * 8;
    const hoverY = Math.sin(e.animPhase * 0.45) * 4;

    // 1. 발밑 전용 그림자 (날개짓에 맞춰 살짝 크기 변화)
    ctx.save();
    const shadowScale = 1 - Math.sin(e.animPhase * 0.85) * 0.08;
    ctx.fillStyle = "rgba(15, 10, 25, 0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 32, 34 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(0, hoverY);
    ctx.scale(2.8, 2.8); // 기존 박쥐의 2.8배 확대

    if (!flash) {
      ctx.shadowColor = "rgba(168, 85, 247, 0.55)";
      ctx.shadowBlur = 10;
    }

    ctx.fillStyle = flash ? "#ffffff" : "#9333ea";
    ctx.strokeStyle = flash ? "#ffffff" : "#2e1065"; // 짙은 보라색 외곽선
    ctx.lineWidth = 1.1;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 2. 위쪽 관절 꺾임(분절 흔적)이 있는 박쥐 날개
    for (const dir of [-1, 1]) {
      const jointX = dir * 13;
      const jointY = -6.5 + flap * 0.55;
      const tipX = dir * 24;
      const tipY = -1 + flap;

      ctx.beginPath();
      ctx.moveTo(dir * 5, -1.5);
      // 위쪽 날개선 1차: 어깨 -> 날개 위쪽 관절까지
      ctx.quadraticCurveTo(dir * 9, -6.5 + flap * 0.3, jointX, jointY);
      // 날개 위쪽 관절 돌기(분절 흔적)
      ctx.lineTo(dir * 13.6, jointY - 1.8);
      ctx.lineTo(dir * 14.3, jointY + 0.3);
      // 위쪽 날개선 2차: 관절 -> 날개 끝까지 꺾이며 뻗음
      ctx.quadraticCurveTo(dir * 19, -5.5 + flap * 0.85, tipX, tipY);
      // 아래쪽 3단 물갈퀴 굴곡
      ctx.quadraticCurveTo(dir * 19, 0.5 + flap * 0.8, dir * 17, 4.5 + flap * 0.7);
      ctx.quadraticCurveTo(dir * 13.5, 2.2 + flap * 0.5, dir * 12, 5.2 + flap * 0.4);
      ctx.quadraticCurveTo(dir * 8.5, 3.2 + flap * 0.2, dir * 6, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 관절에서 아래 물갈퀴 끝으로 이어지는 분절(뼈대) 선
      if (!flash) {
        ctx.save();
        ctx.strokeStyle = "rgba(46, 16, 101, 0.65)";
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(jointX, jointY);
        ctx.quadraticCurveTo(dir * 15.5, -1 + flap * 0.65, dir * 17, 4.5 + flap * 0.7);
        ctx.moveTo(jointX, jointY);
        ctx.quadraticCurveTo(dir * 12.5, 0 + flap * 0.45, dir * 12, 5.2 + flap * 0.4);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.shadowBlur = 0;

    // 3. 뾰족한 박쥐 귀 (좌우) + 안쪽 연보라 귓바퀴
    for (const dir of [-1, 1]) {
      ctx.fillStyle = flash ? "#ffffff" : "#7e22ce";
      ctx.beginPath();
      ctx.moveTo(dir * 3, -6);
      ctx.lineTo(dir * 7.5, -13.5);
      ctx.lineTo(dir * 7.5, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        ctx.fillStyle = "#e9d5ff";
        ctx.beginPath();
        ctx.moveTo(dir * 4.2, -6.5);
        ctx.lineTo(dir * 6.8, -11.2);
        ctx.lineTo(dir * 6.8, -5.5);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 4. 기존 둥근 몸통 + 선명한 외곽선
    ctx.fillStyle = flash ? "#ffffff" : "#9333ea";
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 5. 2배 커진 또렷한 박쥐 눈 & 하얀 송곳니 2개
    if (!flash) {
      for (const dir of [-1, 1]) {
        const eyeX = dir * 3.4;
        const eyeY = -1.6;

        // 흰자위 (2배 크기의 둥근 눈)
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#2e1065";
        ctx.lineWidth = 0.6;
        ctx.stroke();

        // 붉은 눈동자
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(eyeX - dir * 0.3, eyeY + 0.2, 1.3, 0, Math.PI * 2);
        ctx.fill();

        // 눈동자 하이라이트 반짝임
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(eyeX - dir * 0.6, eyeY - 0.4, 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // 귀여운 뱀파이어 송곳니 2개
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(-2.6, 2.6);
      ctx.lineTo(-1.6, 4.9);
      ctx.lineTo(-0.8, 2.6);
      ctx.moveTo(2.6, 2.6);
      ctx.lineTo(1.6, 4.9);
      ctx.lineTo(0.8, 2.6);
      ctx.fill();
    }

    ctx.restore();
  } else if (e.type === "skeleton") {

    ctx.translate(0, Math.sin(e.animPhase * 0.9) * 3);
    drawPoly(
      [
        [0, -14],
        [-14, 14],
        [-6, 10],
        [0, 16],
        [6, 10],
        [14, 14],
      ],
      flash ? "#fff" : "#3b0764",
      flash ? "#fff" : "#a855f7",
      1.5,
    );
    ctx.fillStyle = flash ? "#fff" : "#581c87";
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.quadraticCurveTo(-8, -22, 2, -26);
    ctx.quadraticCurveTo(10, -18, 10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#090d16";
    ctx.beginPath();
    ctx.arc(0, -7, 6.2, 0, Math.PI * 2);
    ctx.fill();
    drawPoly(
      [
        [-4, -8],
        [-1, -6.5],
        [-3.5, -5.5],
      ],
      "#f43f5e",
    );
    drawPoly(
      [
        [4, -8],
        [1, -6.5],
        [3.5, -5.5],
      ],
      "#f43f5e",
    );
    const staffY = Math.sin(e.animPhase * 1.4) * 2;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(13, 12 + staffY);
    ctx.lineTo(15, -12 + staffY);
    ctx.stroke();
    ctx.fillStyle = "rgba(244, 63, 94, 0.4)";
    ctx.beginPath();
    ctx.arc(15, -14 + staffY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.arc(15, -14 + staffY, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === "spider") {
    const bodyCol = flash ? "#ffffff" : "#1e1b4b";
    const markCol = flash ? "#ffffff" : "#84cc16"; // 등 위의 형광 연두색 독 무늬
    const wiggle = Math.sin(e.animPhase * 2.5) * 4;

    // 1. 좌우 4쌍(총 8개)의 꺾인 거미 다리 (이동 시 파닥거림)
    ctx.strokeStyle = flash ? "#ffffff" : "#312e81";
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const legY = -10 + i * 6.5;
      const step = i % 2 === 0 ? wiggle : -wiggle;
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
    ctx.beginPath();
    ctx.ellipse(0, -4, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPoly(
      [
        [0, -11],
        [6, -4],
        [0, 3],
        [-6, -4],
      ],
      markCol,
    );

    // 3. 거미 머리(앞몸통) & 붉은 눈 4개
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(0, 12, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(-3.5, 14, 1.8, 0, Math.PI * 2);
    ctx.arc(3.5, 14, 1.8, 0, Math.PI * 2);
    ctx.arc(-6, 12, 1.3, 0, Math.PI * 2);
    ctx.arc(6, 12, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === "golem") {
    // 발밑 그림자
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.beginPath();
    ctx.ellipse(0, 22, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const walkY = Math.sin(e.animPhase * 0.6) * 2.5;
    ctx.translate(0, walkY);

    // 거대한 바위 팔 (좌우)
    const armSwing = Math.sin(e.animPhase * 0.6) * 3;
    drawPoly(
      [
        [-26, -6 - armSwing],
        [-18, -14 - armSwing],
        [-16, 14 - armSwing],
        [-25, 16 - armSwing],
      ],
      flash ? "#fff" : "#78350f",
    );
    drawPoly(
      [
        [26, -6 + armSwing],
        [18, -14 + armSwing],
        [16, 14 + armSwing],
        [25, 16 + armSwing],
      ],
      flash ? "#fff" : "#78350f",
    );

    // 울퉁불퉁한 흙·바위 몸통
    drawPoly(
      [
        [-16, -22],
        [0, -26],
        [16, -22],
        [21, -4],
        [17, 18],
        [0, 22],
        [-17, 18],
        [-21, -4],
      ],
      flash ? "#fff" : "#92400e",
    );
    // 바위 밝은 면 입체감
    drawPoly(
      [
        [-12, -18],
        [0, -21],
        [12, -18],
        [14, -4],
        [-14, -4],
      ],
      flash ? "#fff" : "#b45309",
    );

    // 이모지 석상처럼 굵은 눈썹과 빛나는 황금 눈·코어
    if (!flash) {
      ctx.fillStyle = "#451a03";
      ctx.fillRect(-12, -12, 24, 4); // 굵은 눈썹 바위
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(-9, -7, 6, 4); // 왼쪽 황금 눈
      ctx.fillRect(3, -7, 6, 4); // 오른쪽 황금 눈
      // 가슴 황금 룬 코어
      drawPoly(
        [
          [0, 1],
          [6, 7],
          [0, 13],
          [-6, 7],
        ],
        "#fbbf24",
      );
    }
  } else if (e.type === "ghost") {
    // 발밑 그림자
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.ellipse(0, 26, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const floatY = Math.sin(e.animPhase * 0.8) * 5;
    const tailWave = Math.sin(e.animPhase * 1.4) * 4;
    ctx.translate(0, floatY);

    // 유령 몸체 (둥근 머리 + 물결치는 꼬리 자락)
    ctx.fillStyle = flash ? "#ffffff" : "rgba(224, 242, 254, 0.92)";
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
      drawPoly(
        [
          [-10, -23],
          [-12, -33],
          [-4, -27],
          [0, -35],
          [4, -27],
          [12, -33],
          [10, -23],
        ],
        "#fbbf24",
      );
      // 루비 보석 장식 (왕관 중앙)
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(0, -26, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 강렬한 루비 붉은 눈과 웃는 입
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(-7, -7, 3.2, 0, Math.PI * 2);
      ctx.arc(7, -7, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -1, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else if (e.type === "dokkaebi") {
    const hover = Math.sin(e.animPhase * 0.8) * 3;
    ctx.save();
    ctx.translate(0, hover);
    ctx.scale(0.7, 0.7); // 기존 대비 30% 축소

    // 1. 뒤쪽 풍성한 청회색 갈기 머리카락 (머리 위 갈기 + 양옆 구렛나루 수염)
    drawPoly(
      [
        [-26, -24],
        [-34, -36],
        [-18, -35],
        [-10, -42],
        [2, -35],
        [14, -41],
        [24, -34],
        [35, -36],
        [30, -22],
        [38, -10],
        [37, 12],
        [28, 36],
        [20, 24],
        [-20, 24],
        [-28, 36],
        [-37, 12],
        [-38, -10],
        [-35, -20],
      ],
      flash ? "#ffffff" : "#37474f",
      "#263238",
      1.8,
    );

    // 2. 갈기 양옆 뾰족한 붉은 도깨비 귀
    drawPoly(
      [
        [-27, -14],
        [-36, -22],
        [-33, -2],
        [-26, 4],
      ],
      flash ? "#ffffff" : "#e53935",
    );
    drawPoly(
      [
        [27, -14],
        [36, -22],
        [33, -2],
        [26, 4],
      ],
      flash ? "#ffffff" : "#e53935",
    );
    if (!flash) {
      drawPoly(
        [
          [-28, -11],
          [-33, -16],
          [-31, -4],
        ],
        "#8e1919",
      );
      drawPoly(
        [
          [28, -11],
          [33, -16],
          [31, -4],
        ],
        "#8e1919",
      );
    }

    // 3. 다홍빛 도깨비 얼굴 윤곽
    ctx.fillStyle = flash ? "#ffffff" : "#ef5350";
    ctx.strokeStyle = flash ? "#ffffff" : "#b71c1c";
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
    ctx.fillStyle = flash ? "#ffffff" : "#fdd835";
    ctx.strokeStyle = flash ? "#ffffff" : "#f57f17";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-21, -15);
    ctx.quadraticCurveTo(-25, -29, -20, -40);
    ctx.quadraticCurveTo(-13, -27, -12, -16);
    ctx.quadraticCurveTo(-16.5, -13, -21, -15);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(21, -15);
    ctx.quadraticCurveTo(25, -29, 20, -40);
    ctx.quadraticCurveTo(13, -27, 12, -16);
    ctx.quadraticCurveTo(16.5, -13, 21, -15);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (!flash) {
      // 5. 짙은 적갈색 눈두덩이 + 연노랑 눈 + 검은 눈동자
      ctx.fillStyle = "#9a1b1b";
      ctx.beginPath();
      ctx.ellipse(-12, -4, 8.5, 9.5, -0.1, 0, Math.PI * 2);
      ctx.ellipse(12, -4, 8.5, 9.5, 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff9c4";
      ctx.beginPath();
      ctx.arc(-11.5, -3.5, 6, 0, Math.PI * 2);
      ctx.arc(11.5, -3.5, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#263238";
      ctx.beginPath();
      ctx.arc(-11, -3.5, 2.7, 0, Math.PI * 2);
      ctx.arc(11, -3.5, 2.7, 0, Math.PI * 2);
      ctx.fill();

      // 6. 양 볼의 살구빛 볼터치
      ctx.fillStyle = "rgba(255, 167, 138, 0.7)";
      ctx.beginPath();
      ctx.ellipse(-19, 9, 5.5, 3.2, 0.15, 0, Math.PI * 2);
      ctx.ellipse(19, 9, 5.5, 3.2, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // 7. 도톰한 주먹코
      ctx.fillStyle = "#d32f2f";
      ctx.beginPath();
      ctx.arc(0, 6, 4.2, 0, Math.PI * 2);
      ctx.arc(-4.2, 7.5, 2.8, 0, Math.PI * 2);
      ctx.arc(4.2, 7.5, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // 8. 입술 테두리 & 크게 벌린 입안
      ctx.fillStyle = "#9a1b1b";
      ctx.beginPath();
      ctx.moveTo(-20, 13);
      ctx.quadraticCurveTo(0, 17, 20, 13);
      ctx.bezierCurveTo(18, 28, -18, 28, -20, 13);
      ctx.fill();

      ctx.fillStyle = "#3e1212";
      ctx.beginPath();
      ctx.moveTo(-16, 15);
      ctx.quadraticCurveTo(0, 18, 16, 15);
      ctx.bezierCurveTo(14, 25, -14, 25, -16, 15);
      ctx.fill();

      // 9. 위아래 이빨과 뾰족한 송곳니
      ctx.fillStyle = "#fff9c4";
      drawPoly(
        [
          [-13, 15.5],
          [-10.5, 21.5],
          [-8, 16],
        ],
        "#fff9c4",
      );
      drawPoly(
        [
          [13, 15.5],
          [10.5, 21.5],
          [8, 16],
        ],
        "#fff9c4",
      );
      ctx.fillRect(-6, 16.2, 4.5, 3);
      ctx.fillRect(1.5, 16.2, 4.5, 3);
      drawPoly(
        [
          [-10, 23],
          [-8, 18.5],
          [-6, 23],
        ],
        "#fff9c4",
      );
      drawPoly(
        [
          [10, 23],
          [8, 18.5],
          [6, 23],
        ],
        "#fff9c4",
      );
      ctx.fillRect(-4, 20.5, 3.5, 2.8);
      ctx.fillRect(0.5, 20.5, 3.5, 2.8);
    }
    ctx.restore();
  } else if (e.type === "boss") {
    const hover = Math.sin(e.animPhase * 0.5) * 4,
      wingFlap = Math.sin(e.animPhase * 0.7) * 10;
    ctx.save();
    ctx.rotate(e.animPhase * 0.15);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.7)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const hex = Array.from({ length: 6 }, (_, k) => [
      Math.cos((k * Math.PI) / 3) * (e.radius + 12),
      Math.sin((k * Math.PI) / 3) * (e.radius + 12),
    ]);
    drawPoly(hex, null, "rgba(239, 68, 68, 0.55)", 2);
    ctx.restore();
    ctx.translate(0, hover);
    for (const dir of [-1, 1]) {
      ctx.fillStyle = flash ? "#fff" : "#450a0a";
      ctx.strokeStyle = flash ? "#fff" : "#ef4444";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dir * 12, -10);
      ctx.quadraticCurveTo(dir * 42, -46 + wingFlap, dir * 64, -22 + wingFlap);
      ctx.lineTo(dir * 50, -2 + wingFlap * 0.6);
      ctx.lineTo(dir * 58, 14 + wingFlap * 0.3);
      ctx.lineTo(dir * 34, 12);
      ctx.lineTo(dir * 16, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    drawPoly(
      [
        [-24, 10],
        [-28, 36],
        [-10, 28],
        [0, 40],
        [10, 28],
        [28, 36],
        [24, 10],
      ],
      flash ? "#fff" : "#1e1b4b",
    );
    drawPoly(
      [
        [-34, -14],
        [-14, -26],
        [14, -26],
        [34, -14],
        [22, 18],
        [0, 26],
        [-22, 18],
      ],
      flash ? "#fff" : "#7f1d1d",
      flash ? "#fff" : "#f59e0b",
      2.5,
    );
    for (const dir of [-1, 1])
      drawPoly(
        [
          [dir * 16, -22],
          [dir * 42, -32],
          [dir * 36, -8],
          [dir * 20, -10],
        ],
        flash ? "#fff" : "#312e81",
      );
    drawPoly(
      [
        [0, -10],
        [9, 2],
        [0, 14],
        [-9, 2],
      ],
      "#fef08a",
    );
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(0, 2, 4, 0, Math.PI * 2);
    ctx.fill();
    drawPoly(
      [
        [-14, -20],
        [-10, -40],
        [0, -34],
        [10, -40],
        [14, -20],
        [0, -12],
      ],
      flash ? "#fff" : "#18181b",
    );
    ctx.fillStyle = flash ? "#fff" : "#facc15";
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 10, -34);
      ctx.quadraticCurveTo(dir * 28, -56, dir * 18, -64);
      ctx.quadraticCurveTo(dir * 18, -46, dir * 6, -37);
      ctx.closePath();
      ctx.fill();
    }
    drawPoly(
      [
        [-10, -27],
        [-3, -24],
        [-8, -21],
      ],
      "#fef08a",
    );
    drawPoly(
      [
        [10, -27],
        [3, -24],
        [8, -21],
      ],
      "#fef08a",
    );
    const handBob = Math.sin(e.animPhase * 0.9) * 5;
    for (const dir of [-1, 1]) {
      ctx.fillStyle = flash ? "#fff" : "#991b1b";
      ctx.beginPath();
      ctx.arc(dir * 38, 6 + handBob * dir, 9, 0, Math.PI * 2);
      ctx.fill();
      drawPoly(
        [
          [dir * 34, 12 + handBob * dir],
          [dir * 40, 24 + handBob * dir],
          [dir * 45, 11 + handBob * dir],
        ],
        "#facc15",
        null,
        0,
        false,
      );
    }
  } else if (e.type === "mushroomBoss") {
    const t = e.animPhase * 1.3;
    const isCharging = e.throwState === "charge";
    const isCooldown = e.throwState === "cooldown";
    const wobble = isCharging
      ? Math.sin(e.animPhase * 35) * 0.12
      : Math.sin(t * 2.0);
    const scaleX = (1 - wobble * 0.08) * (isCharging ? 1.15 : 1.0);
    const scaleY = (1 + wobble * 0.1) * (isCharging ? 1.12 : 1.0);
    const facing = player.x >= e.x ? -1 : 1;

    ctx.save();
    ctx.fillStyle = "rgba(20, 10, 10, 0.36)";
    ctx.beginPath();
    ctx.ellipse(0, 34, 40, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.scale(2.15, 2.15);
    ctx.scale(facing, 1);
    ctx.translate(0, 14);
    ctx.scale(scaleX, scaleY);
    ctx.translate(0, -14);

    if (!flash) {
      ctx.shadowColor = isCharging
        ? "rgba(248, 113, 113, 0.8)"
        : "rgba(251, 146, 60, 0.45)";
      ctx.shadowBlur = isCharging ? 12 : 7;
    }

    const stemGrad = ctx.createLinearGradient(-4, -2, 12, 16);
    if (flash) {
      stemGrad.addColorStop(0, "#ffffff");
      stemGrad.addColorStop(1, "#f8fafc");
    } else {
      stemGrad.addColorStop(0, "#f5efe6");
      stemGrad.addColorStop(0.65, "#e7dccb");
      stemGrad.addColorStop(1, "#cbbba0");
    }
    ctx.fillStyle = stemGrad;
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.quadraticCurveTo(-2, 7, -6, 13);
    ctx.bezierCurveTo(-7, 17, 13, 18, 13, 13);
    ctx.quadraticCurveTo(8, 6, 8, -3);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    if (!flash) {
      ctx.fillStyle = "rgba(120, 90, 60, 0.25)";
      ctx.beginPath();
      ctx.ellipse(2, 0, 7, 3, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.rotate(-0.22 + wobble * 0.04);
    const capRegrow = isCooldown
      ? 0.65 + 0.35 * (1 - Math.max(0, e.throwTimer) / 1.4)
      : 1.0;
    ctx.scale(capRegrow, capRegrow);

    drawMushroomCap(ctx, flash);

    if (!flash) {
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#854d0e";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, -23);
      ctx.lineTo(2, -19.5);
      ctx.lineTo(6, -19.5);
      ctx.lineTo(3, -17);
      ctx.lineTo(4, -13.5);
      ctx.lineTo(0, -15.5);
      ctx.lineTo(-4, -13.5);
      ctx.lineTo(-3, -17);
      ctx.lineTo(-6, -19.5);
      ctx.lineTo(-2, -19.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  } else if (e.type === "pumpkin") {
    ctx.save();

    const t = e.animPhase * 1.4;
    const hoverY = Math.sin(t * 2) * 2;

    ctx.translate(0, hoverY);

    // 호박 몸통
    ctx.fillStyle = "#fb923c";
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 눈
    ctx.fillStyle = "#111";

    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(-2, -6);
    ctx.lineTo(-2, 0);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(6, -2);
    ctx.lineTo(2, -6);
    ctx.lineTo(2, 0);
    ctx.closePath();
    ctx.fill();

    // 입
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(0, 8);
    ctx.lineTo(6, 4);
    ctx.stroke();

    // 꼭지
    ctx.strokeStyle = "#166534";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, -16);
    ctx.stroke();

    ctx.restore();
  } else if (e.type === "orangeMushroom") {
    const t = e.animPhase * 1.4;
    // 위아래로 부드럽게 꿀렁대는 사인파 (점프 대신 탱글탱글한 꿀렁임)
    const wobble = Math.sin(t * 2.2);
    const scaleX = 1 - wobble * 0.08;
    const scaleY = 1 + wobble * 0.1;
    const facing = player.x >= e.x ? -1 : 1; // 원본처럼 왼쪽 기울기 기준, 오른쪽 이동 시 좌우 반전

    ctx.save();
    ctx.scale(facing, 1);
    // 바닥에 발을 붙인 채 위아래로 꿀렁거리도록 기준점 설정
    ctx.translate(0, 14);
    ctx.scale(scaleX, scaleY);
    ctx.translate(0, -14);

    // 1. 오른쪽으로 살짝 휘어진 통통한 크림색 기둥
    const stemGrad = ctx.createLinearGradient(-4, -2, 12, 16);
    if (flash) {
      stemGrad.addColorStop(0, "#ffffff");
      stemGrad.addColorStop(1, "#f8fafc");
    } else {
      stemGrad.addColorStop(0, "#f5efe6");
      stemGrad.addColorStop(0.65, "#e7dccb");
      stemGrad.addColorStop(1, "#cbbba0");
    }

    ctx.fillStyle = stemGrad;
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.quadraticCurveTo(-2, 7, -6, 13);
    ctx.bezierCurveTo(-7, 17, 13, 18, 13, 13);
    ctx.quadraticCurveTo(8, 6, 8, -3);
    ctx.closePath();
    ctx.fill();

    // 기둥 상단 갓 그늘(그림자)
    if (!flash) {
      ctx.fillStyle = "rgba(120, 90, 60, 0.25)";
      ctx.beginPath();
      ctx.ellipse(2, 0, 7, 3, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 왼쪽으로 비스듬히 기울어진 새빨간 둥근 버섯 갓
    ctx.save();
    // 꿀렁임에 맞춰 갓도 미세하게 까딱임
    ctx.rotate(-0.24 + wobble * 0.04);

    const capGrad = ctx.createRadialGradient(-5, -13, 3, 0, -6, 22);
    if (flash) {
      capGrad.addColorStop(0, "#ffffff");
      capGrad.addColorStop(1, "#fee2e2");
    } else {
      capGrad.addColorStop(0, "#ff5c5c");
      capGrad.addColorStop(0.5, "#e61919");
      capGrad.addColorStop(0.88, "#b91c1c");
      capGrad.addColorStop(1, "#881313");
    }

    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.moveTo(-19, -2);
    ctx.bezierCurveTo(-20, -21, 20, -21, 19, -2);
    ctx.bezierCurveTo(18, 4, -18, 4, -19, -2);
    ctx.closePath();
    ctx.fill();

    // 3. 이미지 속 크고 작은 아이보리 물방울 반점들
    if (!flash) {
      ctx.fillStyle = "#f4efe6";

      // 중앙 큰 메인 반점
      ctx.beginPath();
      ctx.ellipse(0, -6, 5.2, 4.6, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // 상단 반점
      ctx.beginPath();
      ctx.ellipse(-1, -14.5, 4.2, 2.3, 0.05, 0, Math.PI * 2);
      ctx.fill();

      // 좌측 중단 반점
      ctx.beginPath();
      ctx.ellipse(-10.5, -10.5, 3.6, 2.4, -0.45, 0, Math.PI * 2);
      ctx.fill();

      // 좌측 하단 반점
      ctx.beginPath();
      ctx.ellipse(-14.5, -3.5, 2.6, 3.2, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // 우측 상단 반점
      ctx.beginPath();
      ctx.ellipse(9.5, -10.5, 3.8, 2.4, 0.45, 0, Math.PI * 2);
      ctx.fill();

      // 우측 하단 반점
      ctx.beginPath();
      ctx.ellipse(13, -3, 3.2, 2.7, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // 갓 상단 은은한 하이라이트 광택
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.beginPath();
      ctx.ellipse(-6, -13, 6, 2.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // 버섯 갓 종료
    ctx.restore(); // 전체 버섯 종료
  }

  if (e.hp < e.maxHp) {
    const barW = e.radius * 1.8,
      barY = e.isBoss ? -e.radius - 26 : -e.radius - 14,
      barH = e.isBoss ? 7 : 4;
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(-barW / 2, barY, barW, barH);
    ctx.fillStyle = e.isBoss ? "#facc15" : "#ef4444";
    ctx.fillRect(-barW / 2, barY, barW * Math.max(0, e.hp / e.maxHp), barH);
  }
  ctx.restore();
}
function drawMushroomCap(ctx, flash) {
  const capGrad = ctx.createRadialGradient(-5, -13, 3, 0, -6, 22);
  if (flash) {
    capGrad.addColorStop(0, "#ffffff");
    capGrad.addColorStop(1, "#fee2e2");
  } else {
    capGrad.addColorStop(0, "#ff5c5c");
    capGrad.addColorStop(0.5, "#e61919");
    capGrad.addColorStop(0.88, "#b91c1c");
    capGrad.addColorStop(1, "#881313");
  }

  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.moveTo(-19, -2);
  ctx.bezierCurveTo(-20, -21, 20, -21, 19, -2);
  ctx.bezierCurveTo(18, 4, -18, 4, -19, -2);
  ctx.closePath();
  ctx.fill();

  if (!flash) {
    ctx.fillStyle = "#f4efe6";

    ctx.beginPath();
    ctx.ellipse(0, -6, 5.2, 4.6, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-1, -14.5, 4.2, 2.3, 0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-10.5, -10.5, 3.6, 2.4, -0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-14.5, -3.5, 2.6, 3.2, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(9.5, -10.5, 3.8, 2.4, 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(13, -3, 3.2, 2.7, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.beginPath();
    ctx.ellipse(-6, -13, 6, 2.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
  }
}
