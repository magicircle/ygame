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
  isDokkaebiBoss = false,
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
      } else if (isDokkaebiBoss) {
    Object.assign(monster, {
      type: "dokkaebi",
      hue: 215, // 붉은 도깨비를 선명한 푸른 색조로 변경
      isBoss: true,
      isKingBoss: true, // 처치 시 15% 왕보석 드롭 공유
      isDokkaebiBoss: true,
      radius: 42, // 일반 도깨비(25)보다 거대한 보스 크기
      speed: 62,
      hp: 1050 * scale,
      maxHp: 1050 * scale,
      xpValue: 0,
      damage: 36,
      attackTimer: 2.5,
    });
    spawnFloatingText(
      player.x,
      player.y - 75,
      "👹 청도깨비 대왕 출현! (경험치 15% 왕보석) 👹",
      "#38bdf8",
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

// 🏜️ 모래 골렘 3마리 무리(Swarm) 스폰 (5레벨부터 등장)
function spawnSandGolemSwarm() {
  const baseAngle = Math.random() * Math.PI * 2;
  const dist =
    Math.hypot(canvas.width / 2 / viewZoom, canvas.height / 2 / viewZoom) + 80;

  const centerX = player.x + Math.cos(baseAngle) * dist;
  const centerY = player.y + Math.sin(baseAngle) * dist;
  const scale = 1 + (player.level - 1) * 0.5;

  // 3마리가 삼각형 대형으로 몰려오도록 배치
  const offsets = [
    { dx: 0, dy: 0 },
    { dx: -46, dy: 40 },
    { dx: 46, dy: 40 },
  ];

  for (const off of offsets) {
    enemies.push({
      x: centerX + off.dx,
      y: centerY + off.dy,
      type: "golem",
      isSandGolem: true, // 모래색 적용 플래그
      isBoss: false,
      hitFlash: 0,
      squash: 0,
      animPhase: Math.random() * Math.PI * 2,
      attackTimer: 6.0,
      radius: 23,
      speed: 52,
      hp: 95 * scale,
      maxHp: 95 * scale,
      xpValue: ENEMY_XP.golem,
      damage: 18,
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
