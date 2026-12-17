const $ = (id) => document.getElementById(id);
const canvas = $("gameCanvas");
const ctx = canvas.getContext("2d", { alpha: false });
const ui = {
  heroSelect: $("heroSelect"),
  pauseBtn: $("pauseBtn"),
  newGameBtn: $("newGameBtn"),
  xpBarFill: $("xpBarFill"),
  hpBarFill: $("hpBarFill"),
  levelDisplay: $("levelDisplay"),
  timeDisplay: $("timeDisplay"),
  killDisplay: $("killDisplay"),
  weaponBar: $("weaponBar"),
  passiveBar: $("passiveBar"),
  dashIndicator: $("dashIndicator"),
  startScreen: $("startScreen"),
  pauseScreen: $("pauseScreen"),
  levelUpScreen: $("levelUpScreen"),
  chestScreen: $("chestScreen"),
  gameOverScreen: $("gameOverScreen"),
  upgradeCardsContainer: $("upgradeCardsContainer"),
  chestRewardContainer: $("chestRewardContainer"),
  chestDesc: $("chestDesc"),
  finalStats: $("finalStats"),
  heroCardsContainer: $("heroCardsContainer"),
};

let viewZoom = 1.0;

const resizeCanvas = () => {
  const isMobilePortrait =
    window.innerWidth < 1100 && window.innerHeight > window.innerWidth;
  // 모바일 세로 화면에서만 상단 메뉴 높이(135px)만큼 캔버스를 아래로 내림 (PC는 0)
  const topOffset = isMobilePortrait ? 135 : 0;

  canvas.style.position = "fixed";
  canvas.style.left = "0px";
  canvas.style.top = `${topOffset}px`;
  canvas.width = window.innerWidth;
  canvas.height = Math.max(200, window.innerHeight - topOffset);

  // pc 화면에서 게임 화면 크기 확대 비율 조절
  viewZoom = 0.8;
};

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const BOSS_INTERVAL = 60; // 상자 보스 출현 체크 주기(초) - 앞으로 이 숫자 하나만 바꾸면 됩니다
let gameState = "START",
  lastTime = 0,
  elapsedTime = 0,
  nextBossTime = BOSS_INTERVAL,
  kills = 0,
  screenShake = 0,
  hitstopTimer = 0,
  lastBossLevel = 0,
  lastKingBossLevel = 0;

// ⚔️ 5레벨 단위 특별 스테이지(6대 보스전) 상태 변수
let specialStageActive = false;
let specialArenaX = 0;
let specialArenaY = 0;
const SPECIAL_ARENA_RADIUS = 620;

const camera = { x: 0, y: 0, initialized: false };

const GEM_TIERS = [
  { minBase: 100, color: "#e879f9" }, // 보스 (네온 마젠타)
  { minBase: 70, color: "#f43f5e" }, // 도깨비 (루비 빨강)
  { minBase: 30, color: "#fbbf24" }, // 골렘·왕유령 (황금)
  { minBase: 20, color: "#fb923c" }, // 주황버섯 (오렌지)
  { minBase: 10, color: "#c084fc" }, // 해골 마법사 (보라)
  { minBase: 4, color: "#38bdf8" }, // 박쥐 (파랑)
  { minBase: 0, color: "#34d399" }, // 슬라임 기본 (초록)
];

function drawStyledGem(x, y, baseValue, isMega) {
  const tier =
    GEM_TIERS.find((t) => baseValue >= t.minBase) ||
    GEM_TIERS[GEM_TIERS.length - 1];
  const r = isMega ? 14 : 7.5;
  drawPoly(
    [
      [x, y - r],
      [x + r, y],
      [x, y + r],
      [x - r, y],
    ],
    tier.color,
  );
  drawPoly(
    [
      [x, y - r],
      [x + r, y],
      [x, y + r],
      [x - r, y],
    ],
    "rgba(255, 255, 255, 0.22)",
  );
  const mid = r * 0.8;
  drawPoly(
    [
      [x, y - mid],
      [x + mid, y],
      [x, y + mid],
      [x - mid, y],
    ],
    tier.color,
  );
  const hr = r * 0.44,
    hy = y - r * 0.34;
  drawPoly(
    [
      [x, hy - hr],
      [x + hr, hy],
      [x, hy + hr],
      [x - hr, hy],
    ],
    "#ffffff",
  );
}

const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if ((e.key === "m" || e.key === "M") && gameState === "PLAYING") {
    gems.push({
      x: player.x + 350,
      y: player.y + (Math.random() - 0.5) * 40,
      value: 300,
      magnetized: false,
      isMega: true,
    });
  }
});

window.addEventListener("keyup", (e) => (keys[e.code] = false));

function resetControls() {
  for (const k in keys) keys[k] = false;
  joystick.active = false;
  joystick.dx = 0;
  joystick.dy = 0;
}

window.addEventListener("blur", resetControls);
window.addEventListener("pointercancel", resetControls);

window.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  if (gameState === "PLAYING") triggerDash();
});
ui.heroSelect.addEventListener("change", (e) => {
  applyHeroPreset(e.target.value, true);
  syncHeroCardSelection(e.target.value);
  e.target.blur();
});
function togglePause() {
  if (gameState === "PLAYING") {
    gameState = "PAUSED";
    Object.assign(joystick, { active: false, dx: 0, dy: 0 });
    ui.pauseBtn.innerHTML = "▶️ 재개";
    ui.pauseBtn.classList.add("paused");
    ui.pauseScreen.classList.remove("hidden");
  } else if (gameState === "PAUSED") {
    gameState = "PLAYING";
    ui.pauseBtn.innerHTML = "⏸️ 중지";
    ui.pauseBtn.classList.remove("paused");
    ui.pauseScreen.classList.add("hidden");
    lastTime = performance.now();
  }
}
function startNewGame() {
  initOrbitalBoltPatterns();
  [
    ui.startScreen,
    ui.pauseScreen,
    ui.levelUpScreen,
    ui.chestScreen,
    ui.gameOverScreen,
  ].forEach((el) => el.classList.add("hidden"));
  initGame();
  gameState = "PLAYING";
  lastTime = performance.now();
}
function openHeroSelectScreen() {
  gameState = "START";
  Object.assign(joystick, { active: false, dx: 0, dy: 0 });
  [ui.pauseScreen, ui.levelUpScreen, ui.chestScreen, ui.gameOverScreen].forEach(
    (el) => el.classList.add("hidden"),
  );
  syncHeroCardSelection(ui.heroSelect.value || "human");
  renderHeroSelectCards();
  ui.startScreen.classList.remove("hidden");
}
ui.pauseBtn.addEventListener("click", (e) => {
  e.currentTarget.blur();
  if (gameState === "PLAYING" || gameState === "PAUSED") togglePause();
});
ui.newGameBtn.addEventListener("click", (e) => {
  e.currentTarget.blur();
  openHeroSelectScreen();
});
$("resumeModalBtn").addEventListener("click", (e) => {
  e.currentTarget.blur();
  if (gameState === "PAUSED") togglePause();
});
$("newGameModalBtn").addEventListener("click", (e) => {
  e.currentTarget.blur();
  openHeroSelectScreen();
});

// 모바일 전체화면(최대화) 토글 버튼
const fullscreenBtn = $("fullscreenBtn");
if (fullscreenBtn) {
  fullscreenBtn.addEventListener("click", async (e) => {
    e.currentTarget.blur();
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        }
      }
    } catch (err) {
      console.log("전체화면 전환 미지원 환경:", err);
    }
  });

  const updateFullscreenLabel = () => {
    const isFull = !!(
      document.fullscreenElement || document.webkitFullscreenElement
    );
    fullscreenBtn.textContent = isFull ? "🗗 축소" : "⛶ 최대화";
  };
  document.addEventListener("fullscreenchange", updateFullscreenLabel);
  document.addEventListener("webkitfullscreenchange", updateFullscreenLabel);
}

const joystick = {
  active: false,
  startX: 0,
  startY: 0,
  currX: 0,
  currY: 0,
  dx: 0,
  dy: 0,
};
const joystickZone = $("joystickZone");

let allowEvolution = false; // 초월 무기 등장 여부 (기본값: ON)
$("evoToggleBtn").addEventListener("click", (e) => {
  e.currentTarget.blur();
  allowEvolution = !allowEvolution;
  e.currentTarget.innerHTML = allowEvolution ? "🌟 초월: ON" : "🚫 초월: OFF";
  e.currentTarget.style.borderColor = allowEvolution ? "#facc15" : "#64748b";
  e.currentTarget.style.color = allowEvolution ? "#fde047" : "#94a3b8";
  updateHUD();
});

let lastTapTime = 0;
joystickZone.addEventListener("pointerdown", (e) => {
  if (gameState !== "PLAYING") return;
  const now = performance.now();
  if (now - lastTapTime < 260) triggerDash();
  lastTapTime = now;
  Object.assign(joystick, {
    active: true,
    startX: e.clientX,
    startY: e.clientY,
    currX: e.clientX,
    currY: e.clientY,
  });
});
window.addEventListener("pointermove", (e) => {
  if (!joystick.active) return;
  joystick.currX = e.clientX;
  joystick.currY = e.clientY;
  const dist = Math.hypot(
    joystick.currX - joystick.startX,
    joystick.currY - joystick.startY,
  );
  joystick.dx = dist > 5 ? (joystick.currX - joystick.startX) / dist : 0;
  joystick.dy = dist > 5 ? (joystick.currY - joystick.startY) / dist : 0;
});
window.addEventListener("pointerup", () =>
  Object.assign(joystick, { active: false, dx: 0, dy: 0 }),
);
let player = {},
  bullets = [],
  enemyBullets = [],
  slashEffects = [],
  lightningBolts = [],
  explosions = [],
  enemies = [],
  gems = [],
  fieldItems = [],
  particles = [],
  floatingTexts = [],
  afterimages = [],
  enemySpawnTimer = 0,
  batSwarmTimer = 18;
sandGolemTimer = 20;

let blackholes = []; // ◀ 추가
let orbitalBeams = []; // ◀ 오비탈 빔 연출 이펙트 배열
let bossShockwaves = []; // ◀ 킹왕짱 슬라임 점프 찍기 충격파 배열
let bossProjectiles = []; // ◀ 대왕 꿀렁 버섯 던지기 투사체 배열

function getStats() {
  const p = player.passives;
  return {
    dmgMult: player.damageMult * (1 + p.powerCore * 0.16),
    speedMult: 1 + p.accelThruster * 0.1,
    projSpeedMult: 1 + p.accelThruster * 0.12,
    cdMult: Math.max(0.45, 1 - p.arcCapacitor * 0.07),
    areaMult: 1 + p.areaCore * 0.14,
    xpMult: 1 + p.magnetModule * 0.12,
    magnetRange: player.magnetRadius * (1 + p.magnetModule * 0.3),
    pickupRadius: 58 * player.scale * (1 + p.magnetModule * 0.15),
  };
}

function applyHeroPreset(heroKey, showEffect = false) {
  const preset = HERO_PRESETS[heroKey] || HERO_PRESETS.human;
  const isMidGame =
    showEffect && (gameState === "PLAYING" || gameState === "PAUSED");

  if (isMidGame) {
    // [게임 진행 중 교체] 무기·패시브·레벨은 모두 유지하고 영웅 능력치와 외형만 교체
    const prevPreset = HERO_PRESETS[player.hero] || HERO_PRESETS.human;
    const hpRatio = player.maxHp > 0 ? player.hp / player.maxHp : 1;
    const bonusHp = Math.max(0, player.maxHp - prevPreset.maxHp); // 보너스 카드로 얻은 추가 체력 보존
    const bonusDmgRatio =
      prevPreset.damageMult > 0 ? player.damageMult / prevPreset.damageMult : 1; // 리미트 브레이크 배율 보존
    const bonusCrit = Math.max(0, player.critChance - prevPreset.critChance); // 추가 치명타 보존

    const newMaxHp = preset.maxHp + bonusHp;
    Object.assign(player, {
      hero: heroKey,
      scale: preset.scale,
      radius: 16 * preset.scale,
      maxHp: newMaxHp,
      hp: Math.max(1, Math.round(newMaxHp * hpRatio)), // 기존 체력 % 비율 유지
      baseSpeed: preset.speed,
      damageMult: preset.damageMult * bonusDmgRatio,
      critChance: Math.min(0.95, preset.critChance + bonusCrit),
      dashCooldownMax: preset.dashCooldown,
      dashCooldown: Math.min(player.dashCooldown, preset.dashCooldown),
    });

    screenShake = 10;
    player.squashX = 1.35;
    player.squashY = 0.7;
    spawnParticles(player.x, player.y, preset.auraColor || "#38bdf8", 22, 1.5);
    playSFX("dash");
    spawnFloatingText(
      player.x,
      player.y - 25,
      `★ ${preset.name} 변신! ★`,
      preset.auraColor || "#38bdf8",
      true,
    );
  } else {
    // [새 게임 시작 시] 영웅 프리셋과 무기 덱을 초기 상태로 세팅
    Object.assign(player, {
      hero: heroKey,
      scale: preset.scale,
      radius: 16 * preset.scale,
      maxHp: preset.maxHp,
      hp: preset.maxHp,
      baseSpeed: preset.speed,
      damageMult: preset.damageMult,
      critChance: preset.critChance,
      dashCooldownMax: preset.dashCooldown,
      dashCooldown: 0,
    });

    const deckSet = new Set(selectedDeck);
    for (const key of Object.keys(WEAPON_META)) {
      const isInDeck = deckSet.has(key);
      player.weapons[key].level = isInDeck ? preset.weapons[key] || 0 : 0;
      player.weapons[key].evolved = false;
    }
    for (let i = 0; i < Math.min(2, selectedDeck.length); i++) {
      const wKey = selectedDeck[i];
      if (player.weapons[wKey] && player.weapons[wKey].level === 0) {
        player.weapons[wKey].level = 1;
      }
    }
  }

  updateHUD();
}

function initGame() {
  const selectedHero = ui.heroSelect.value || "human";
  player = {
    // 영웅 세팅 초기 1레벨에서 레벨업에 필요한 경험치 nextXp: 20
    hero: selectedHero,
    scale: 1.0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tilt: 0,
    squashX: 1.0,
    squashY: 1.0,
    radius: 16,
    baseSpeed: 245,
    hp: 130,
    maxHp: 130,
    level: 1,
    xp: 0,
    nextXp: 20,

    facing: 1,
    aimAngle: 0,
    walkCycle: 0,
    isMoving: false,
    attackSwing: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashCooldownMax: 1.8,
    dashDirX: 1,
    dashDirY: 0,
    blueBurnTimer: 0,
    blueBurnTick: 0,
    blueBurnDmg: 0,
    invulnTimer: 0,
    hurtTimer: 0,
    shieldTimer: 0,
    magnetRadius: 100,
    damageMult: 1.0,
    critChance: 0.15,

    weapons: {
      sword: { level: 1, evolved: false, timer: 0, sweepDir: 1 },
      rifle: { level: 1, evolved: false, timer: 0.2 },
      lightning: { level: 0, evolved: false, timer: 1.0 },
      boomerang: { level: 0, evolved: false, angle: 0, spin: 0, timer: 2.0 },
      drone: { level: 0, evolved: false, angle: 0, timer: 0.5 },
      orb: { level: 0, evolved: false, angle: 0 }, // ◀ 이 줄 추가
      missile: { level: 0, evolved: false, timer: 1.5 },
      blackhole: { level: 0, evolved: false, timer: 2.2 },
      hammer: { level: 0, evolved: false, timer: 0.5 },
      orbital: { level: 0, evolved: false, timer: 1.5 },
    },

    passives: {
      powerCore: 0,
      accelThruster: 0,
      arcCapacitor: 0,
      areaCore: 0,
      magnetModule: 0,
    },
  };
  Object.assign(camera, { x: 0, y: 0, initialized: true });
  ui.pauseBtn.innerHTML = "⏸️ 중지";
  ui.pauseBtn.classList.remove("paused");
  applyHeroPreset(selectedHero, false);

  bullets = [];
  enemyBullets = [];
  slashEffects = [];
  lightningBolts = [];
  explosions = [];
  blackholes = [];
  orbitalBeams = [];
  enemies = [];
  gems = [];
  fieldItems = [];
  particles = [];
  floatingTexts = [];
  afterimages = [];
  blackholes = [];
  orbitalBeams = [];
  bossShockwaves = [];
  bossProjectiles = [];

  elapsedTime = 0;
  nextBossTime = BOSS_INTERVAL;
  kills = 0;
  enemySpawnTimer = 0;
  batSwarmTimer = 18;
  screenShake = 0;
  hitstopTimer = 0;

  ((lastBossLevel = 0), (lastKingBossLevel = 0));
  specialStageActive = false; // 👈 추가
  updateHUD();
}
function triggerDash() {
  if (player.dashCooldown > 0 || player.dashTimer > 0) return;
  let dx =
    (keys["KeyD"] || keys["ArrowRight"] ? 1 : 0) -
    (keys["KeyA"] || keys["ArrowLeft"] ? 1 : 0);
  let dy =
    (keys["KeyS"] || keys["ArrowDown"] ? 1 : 0) -
    (keys["KeyW"] || keys["ArrowUp"] ? 1 : 0);
  if (dx === 0 && dy === 0 && joystick.active) {
    dx = joystick.dx;
    dy = joystick.dy;
  }
  if (dx === 0 && dy === 0) {
    dx = Math.cos(player.aimAngle);
    dy = Math.sin(player.aimAngle);
  } else {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
  }
  Object.assign(player, {
    dashDirX: dx,
    dashDirY: dy,
    dashTimer: 0.18,
    dashCooldown: player.dashCooldownMax,
    invulnTimer: Math.max(player.invulnTimer, 0.3),
    squashX: 1.38,
    squashY: 0.68,
  });
  spawnParticles(
    player.x,
    player.y,
    HERO_PRESETS[player.hero].auraColor || "#38bdf8",
    12,
    1.2,
  );
  playSFX("dash");
}

function grantInvincibility(duration = 3.0) {
  player.invulnTimer = Math.max(player.invulnTimer, duration);
  player.shieldTimer = Math.max(player.shieldTimer, duration);
  spawnParticles(player.x, player.y, "#38bdf8", 16, 1.2);
}

function updateHUD() {
  ui.xpBarFill.style.width = `${Math.min(100, (player.xp / player.nextXp) * 100)}%`;
  ui.hpBarFill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
  ui.levelDisplay.textContent = `LV. ${player.level}`;
  ui.killDisplay.textContent = `처치: ${kills}`;
  const mins = Math.floor(elapsedTime / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(elapsedTime % 60)
    .toString()
    .padStart(2, "0");
  ui.timeDisplay.textContent = `${mins}:${secs}`;
  ui.dashIndicator.innerHTML =
    player.dashCooldown <= 0
      ? `⚡ Space / 더블클릭: <span style="color:#38bdf8;">전술 대시 준비 완료</span>`
      : `⏳ 전술 대시 재충전: ${player.dashCooldown.toFixed(1)}초`;

  ui.weaponBar.innerHTML = "";
  for (const [key, w] of Object.entries(player.weapons)) {
    if (w.level > 0) {
      const meta = WEAPON_META[key];
      const slot = document.createElement("div");
      slot.className = `weapon-slot ${w.evolved ? "evolved" : ""}`;

      slot.title = w.evolved
        ? `${meta.evoName}: ${meta.evoDesc}`
        : `${meta.name} (Lv.${w.level}): ${meta.desc}`;

      const readyEvo =
        !w.evolved &&
        w.level >= MAX_ITEM_LEVEL &&
        player.passives[meta.synergyPassive] > 0;
      slot.innerHTML = w.evolved
        ? `<span>${meta.evoIcon}</span><span class="weapon-lv">MAX★</span>`
        : `<span>${meta.icon}</span><span class="weapon-lv">${w.level}${readyEvo ? "⚡" : ""}</span>`;
      ui.weaponBar.appendChild(slot);
    }
  }
  ui.passiveBar.innerHTML = "";
  let hasPassive = false;
  for (const [key, lv] of Object.entries(player.passives)) {
    if (lv > 0) {
      hasPassive = true;
      const meta = PASSIVE_META[key];
      const slot = document.createElement("div");
      slot.className = "weapon-slot passive";
      slot.innerHTML = `<span>${meta.icon}</span><span class="weapon-lv">${lv}</span>`;
      ui.passiveBar.appendChild(slot);
    }
  }

  ui.passiveBar.style.visibility = hasPassive ? "visible" : "hidden";
}

function spawnParticles(x, y, color, count = 8, speedMult = 1) {
  if (particles.length > 260) count = Math.ceil(count * 0.4);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (50 + Math.random() * 140) * speedMult;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.25 + Math.random() * 0.25,
      maxLife: 0.5,
      color,
      size: 2 + Math.random() * 3,
    });
  }
}
function spawnFireworkEffect(x, y, isEvo = false) {
  const palettes = isEvo
    ? ["#fde047", "#f97316", "#f43f5e", "#38bdf8", "#e879f9", "#4ade80"]
    : ["#fde047", "#fb7185", "#38bdf8", "#a855f7", "#34d399"];
  const mainColor = palettes[Math.floor(Math.random() * palettes.length)];
  const subColor = palettes[Math.floor(Math.random() * palettes.length)];
  const count = isEvo ? 36 : 24;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
    const speed = (isEvo ? 130 : 95) + Math.random() * (isEvo ? 160 : 120);
    const life = 0.45 + Math.random() * 0.35;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      color: i % 2 === 0 ? mainColor : subColor,
      size: (isEvo ? 3.2 : 2.5) + Math.random() * 1.8,
      isFirework: true,
    });
  }
}
function spawnFloatingText(x, y, text, color = "#fff", isCrit = false) {
  if (floatingTexts.length > 85) floatingTexts.shift();
  floatingTexts.push({
    x,
    y: y - 14,
    text,
    color,
    isCrit,
    life: isCrit ? 0.85 : 0.55,
  });
}
function calcDamage(base) {
  const isCrit = Math.random() < player.critChance;
  return {
    val: Math.round(base * getStats().dmgMult * (isCrit ? 2.0 : 1.0)),
    isCrit,
  };
}

function buildAvailableUpgrades() {
  const pool = [];
  if (allowEvolution) {
    // 👈 이 조건문 추가!
    for (const [wKey, w] of Object.entries(player.weapons)) {
      if (!selectedDeck.includes(wKey)) continue; // ◀ 추가

      const meta = WEAPON_META[wKey];
      if (
        !w.evolved &&
        w.level >= MAX_ITEM_LEVEL &&
        player.passives[meta.synergyPassive] > 0
      ) {
        pool.push({
          type: "evolution",
          id: wKey,
          icon: meta.evoIcon,
          title: meta.evoName,
          tag: "★ 초월 진화 ★",
          synergyText: `${meta.name} Lv.5 + ${PASSIVE_META[meta.synergyPassive].name}`,
          desc: meta.evoDesc,
          apply: () => {
            player.weapons[wKey].evolved = true;
          },
        });
      }
    }
  }

  for (const [wKey, w] of Object.entries(player.weapons)) {
    if (!selectedDeck.includes(wKey)) continue; // ◀ 추가

    if (!w.evolved && w.level < MAX_ITEM_LEVEL) {
      const meta = WEAPON_META[wKey],
        pMeta = PASSIVE_META[meta.synergyPassive];
      pool.push({
        type: "weapon",
        id: wKey,
        icon: meta.icon,
        title: meta.name,
        tag: w.level === 0 ? "신규 무기" : `Lv.${w.level} → Lv.${w.level + 1}`,
        synergyText: `진화 조합: ${pMeta.icon} ${pMeta.name}`,
        desc: meta.desc,
        apply: () => {
          player.weapons[wKey].level++;
          if (wKey === "boomerang" && player.weapons[wKey].level === 1)
            player.weapons[wKey].timer = 0.2;
        },
      });
    }
  }

  for (const [pKey, lv] of Object.entries(player.passives)) {
    if (lv < MAX_ITEM_LEVEL) {
      const meta = PASSIVE_META[pKey];
      const linkedWeapons = Object.values(WEAPON_META)
        .filter((w) => w.synergyPassive === pKey)
        .map((w) => `${w.icon} ${w.name}`)
        .join(", ");
      pool.push({
        type: "passive",
        id: pKey,
        icon: meta.icon,
        title: meta.name,
        tag: lv === 0 ? "패시브 코어" : `Lv.${lv} → Lv.${lv + 1}`,
        synergyText: linkedWeapons ? `진화 대상: ${linkedWeapons}` : null,
        desc: meta.desc,
        apply: () => {
          player.passives[pKey]++;
        },
      });
    }
  }

  if (pool.length < 3) {
    for (const b of BONUS_CARDS)
      pool.push({ type: "bonus", ...b, synergyText: null });
  }
  return pool;
}
function triggerLevelUp() {
  resetControls(); // <-- 이 줄을 추가하세요!

  gameState = "LEVELUP";
  playSFX("levelup");
  ui.upgradeCardsContainer.innerHTML = "";
  const pool = buildAvailableUpgrades();
  const evoCards = pool.filter((c) => c.type === "evolution");
  const normalCards = pool
    .filter((c) => c.type !== "evolution")
    .sort(() => 0.5 - Math.random());
  const choices = [...evoCards, ...normalCards].slice(0, 3);
  choices.forEach((item) => {
    const card = document.createElement("div");
    card.className = `card ${item.type === "evolution" ? "evolution-card" : ""}`;
    const tagClass =
      item.type === "evolution"
        ? "evo-tag"
        : item.tag === "신규 무기"
          ? "new-weapon"
          : item.type === "passive"
            ? "passive-tag"
            : "";
    card.innerHTML = `<div class="card-icon">${item.icon}</div><span class="card-tag ${tagClass}">${item.tag}</span><div class="card-title">${item.title}</div><div class="card-desc">${item.desc}</div>${item.synergyText ? `<div class="card-synergy">${item.synergyText}</div>` : ""}`;
    card.onclick = () => {
      item.apply();
      ui.levelUpScreen.classList.add("hidden");
      gameState = "PLAYING";
      lastTime = performance.now();
      grantInvincibility(3.0);
      updateHUD();
    };
    ui.upgradeCardsContainer.appendChild(card);
  });
  ui.levelUpScreen.classList.remove("hidden");
}
function openTreasureChest() {
  resetControls(); // <-- 이 줄을 추가하세요!

  gameState = "CHEST";
  playSFX("chest");
  ui.chestRewardContainer.innerHTML = "";
  const pool = buildAvailableUpgrades();
  const evoCard = pool.find((c) => c.type === "evolution");
  const reward = evoCard || pool[Math.floor(Math.random() * pool.length)];
  reward.apply();
  player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.25);
  ui.chestDesc.textContent = evoCard
    ? "축하합니다! 진화 조건을 달성한 무기가 초월 각성했습니다!"
    : "무작위 장비 강화 및 체력 25% 회복 효과를 획득했습니다!";
  const card = document.createElement("div");
  card.className = `card ${reward.type === "evolution" ? "evolution-card" : ""}`;
  card.style.cursor = "default";

  card.innerHTML = `<div class="card-icon">${reward.icon}</div><span class="card-tag ${reward.type === "evolution" ? "evo-tag" : ""}">${reward.tag}</span><div class="card-title">${reward.title}</div><div class="card-desc">${reward.desc}</div>${reward.synergyText ? `<div class="card-synergy">${reward.synergyText}</div>` : ""}`;

  ui.chestRewardContainer.appendChild(card);
  updateHUD();
  ui.chestScreen.classList.remove("hidden");
}
$("closeChestBtn").addEventListener("click", () => {
  ui.chestScreen.classList.add("hidden");
  gameState = "PLAYING";
  lastTime = performance.now();
  grantInvincibility(3.0);
  updateHUD();
});

const isOutOfBounds = (obj) =>
  Math.abs(obj.x - player.x) >= 4000 || Math.abs(obj.y - player.y) >= 4000;
//보스 제외 x or y 좌표가 영웅과 4000이상 차이나는 요소 제거

function update(dt) {
  if (gameState !== "PLAYING") return;
  if (hitstopTimer > 0) {
    hitstopTimer -= dt;
    return;
  }
  const stats = getStats();
  elapsedTime += dt;
  screenShake = 0;
  if (screenShake > 0) screenShake = Math.max(0, screenShake - 35 * dt);
  if (player.invulnTimer > 0)
    player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  if (player.hurtTimer > 0)
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
  if (player.shieldTimer > 0)
    player.shieldTimer = Math.max(0, player.shieldTimer - dt);
  if (player.attackSwing > 0) player.attackSwing -= dt;
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  const springFactor = 1 - Math.exp(-16 * dt);
  player.squashX += (1.0 - player.squashX) * springFactor;
  player.squashY += (1.0 - player.squashY) * springFactor;

  if (elapsedTime >= nextBossTime) {
    if (lastBossLevel !== player.level) {
      spawnEnemy(true);
      playSFX("boss");
      lastBossLevel = player.level;
    }
    nextBossTime += BOSS_INTERVAL;
  }
  // 매 레벨업마다(2레벨부터) 킹왕짱 슬라임 1마리 출현

  // ⚔️ 5레벨 단위 특별 스테이지(6대 보스 동시 출현) 및 일반 레벨업 순환 보스
  if (
    player.level >= 5 &&
    lastKingBossLevel !== player.level &&
    !specialStageActive &&
    !enemies.some((e) => e.isKingBoss || e.isSpecialStageBoss)
  ) {
    lastKingBossLevel = player.level;
    const mod = player.level % 5;

    if (mod === 0) {
      // 5, 10, 15, 20... 레벨: 특별 스테이지 진입!
      specialStageActive = true;
      specialArenaX = player.x;
      specialArenaY = player.y;

      // 기존 일반 잡몹 및 투사체 정리 (보스만 남김)
      for (let i = enemies.length - 1; i >= 0; i--) {
        if (!enemies[i].isBoss) {
          spawnParticles(enemies[i].x, enemies[i].y, "#94a3b8", 5);
          enemies.splice(i, 1);
        }
      }
      enemyBullets.length = 0;

      spawnSpecialStageBosses(specialArenaX, specialArenaY);
      playSFX("boss");
    } else if (mod === 1) {
      spawnEnemy(false, true, false, false, false, false); // 6, 11, 16... 레벨: 킹왕짱 슬라임
    } else if (mod === 2) {
      spawnEnemy(false, false, false, true, false, false); // 7, 12, 17... 레벨: 대왕 꿀렁 버섯
    } else if (mod === 3) {
      spawnEnemy(false, false, false, false, true, false); // 8, 13, 18... 레벨: 흡혈 박쥐 대왕
    } else {
      spawnEnemy(false, false, false, false, false, true); // 9, 14, 19... 레벨: 청도깨비 대왕
    }
  }

  const nearest = getNearestEnemy();
  if (nearest) {
    let diff =
      Math.atan2(nearest.y - player.y, nearest.x - player.x) - player.aimAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.aimAngle += diff * (1 - Math.exp(-22 * dt));
  }
  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
    player.vx = player.dashDirX * 840;
    player.vy = player.dashDirY * 840;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    afterimages.push({
      x: player.x,
      y: player.y,
      facing: player.facing,
      hero: player.hero,
      scale: player.scale,
      squashX: player.squashX,
      squashY: player.squashY,
      tilt: player.tilt,
      life: 0.2,
    });
  } else {
    let moveX =
      (keys["KeyD"] || keys["ArrowRight"] ? 1 : 0) -
      (keys["KeyA"] || keys["ArrowLeft"] ? 1 : 0);
    let moveY =
      (keys["KeyS"] || keys["ArrowDown"] ? 1 : 0) -
      (keys["KeyW"] || keys["ArrowUp"] ? 1 : 0);
    if (moveX !== 0 || moveY !== 0) {
      const len = Math.hypot(moveX, moveY);
      moveX /= len;
      moveY /= len;
    } else if (joystick.active) {
      moveX = joystick.dx;
      moveY = joystick.dy;
    }
    const currentSpeed = player.baseSpeed * stats.speedMult;
    const accelBlend = 1 - Math.exp(-18 * dt);
    player.vx += (moveX * currentSpeed - player.vx) * accelBlend;
    player.vy += (moveY * currentSpeed - player.vy) * accelBlend;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    const speedMag = Math.hypot(player.vx, player.vy);
    player.isMoving = speedMag > 15;
    player.tilt +=
      (((player.vx * player.facing) / Math.max(1, currentSpeed)) * 0.14 -
        player.tilt) *
      springFactor;
    if (player.isMoving) {
      player.walkCycle += dt * (11 + (speedMag / currentSpeed) * 4);
      if (!nearest) player.aimAngle = Math.atan2(player.vy, player.vx);
    } else player.walkCycle = 0;
  }
  const camSmooth = 1 - Math.exp(-11 * dt);
  camera.x += (player.x - camera.x) * camSmooth;
  camera.y += (player.y - camera.y) * camSmooth;
  player.facing = Math.cos(player.aimAngle) >= 0 ? 1 : -1;

  const weaponConfigs = [
    [
      "sword",
      fireSword,
      (w) => (w.evolved ? 0.55 : Math.max(0.45, 1.15 - w.level * 0.1)),
    ],
    [
      "rifle",
      fireRifle,
      (w) => (w.evolved ? 0.24 : Math.max(0.24, 0.65 - w.level * 0.06)),
    ],
    [
      "lightning",
      fireLightning,
      (w) => (w.evolved ? 0.95 : Math.max(0.95, 2.2 - w.level * 0.2)),
    ],
    [
      "missile",
      fireMissile,
      (w) => (w.evolved ? 1.05 : Math.max(0.95, 2.3 - w.level * 0.18)),
    ], // ◀ 추가
    [
      "blackhole",
      fireBlackhole,
      (w) => (w.evolved ? 2.4 : Math.max(2.1, 4.2 - w.level * 0.22)),
    ], // ◀ 추가
    [
      "orbital",
      fireOrbitalBeam,
      (w) => (w.evolved ? 1.4 : Math.max(1.5, 2.8 - w.level * 0.2)),
    ], // ◀ 오비탈 빔 발사 주기
  ];

  for (const [key, fireFn, cdFn] of weaponConfigs) {
    const w = player.weapons[key];
    if (w.level > 0 && (w.timer -= dt) <= 0) {
      fireFn();
      w.timer = cdFn(w) * stats.cdMult;
    }
  }

  if (player.weapons.hammer.level > 0) {
    const wh = player.weapons.hammer;
    if (!bullets.some((b) => b.kind === "thrownHammer")) {
      if ((wh.timer -= dt) <= 0) {
        fireHammer();
        wh.timer = 1.0 * stats.cdMult;
      }
    }
  }

  if (player.weapons.boomerang.level > 0) {
    const wb = player.weapons.boomerang;
    wb.angle = (wb.angle || 0) + 1.8 * dt;
    wb.spin = (wb.spin || 0) + 10 * dt;
    const activeBoomerangs = bullets.some((b) => b.kind === "boomerang");
    if (!activeBoomerangs && (wb.timer -= dt) <= 0) {
      if (fireBoomerang()) {
        // 부메랑 쿨타임
        const baseCd = wb.evolved
          ? 0.5
          : [0, 1.0, 0.9, 0.8, 0.7, 0.6][wb.level] || 2.0;
        wb.timer = baseCd * stats.cdMult;
      } else {
        wb.timer = 0.15;
      }
    }
  }
  if (player.weapons.drone.level > 0) {
    const w = player.weapons.drone,
      isEvo = w.evolved;
    w.angle += (isEvo ? 3.8 : 2.6) * dt;
    if ((w.timer -= dt) <= 0) {
      const droneCount = isEvo ? 6 : Math.min(4, 1 + Math.floor(w.level / 2));
      for (let d = 0; d < droneCount; d++) {
        const ang = w.angle + (d * Math.PI * 2) / droneCount,
          orbitDist = (isEvo ? 72 : 58) * player.scale;
        const dx = player.x + Math.cos(ang) * orbitDist,
          dy = player.y + Math.sin(ang) * orbitDist;
        const dTarget = getNearestEnemy(dx, dy);
        if (dTarget && Math.hypot(dTarget.x - dx, dTarget.y - dy) < 420) {
          const bAng = Math.atan2(dTarget.y - dy, dTarget.x - dx);
          bullets.push({
            kind: "droneLaser",
            color: isEvo ? "#facc15" : "#f0abfc",
            x: dx,
            y: dy,
            vx: Math.cos(bAng) * (isEvo ? 880 : 700) * stats.projSpeedMult,
            vy: Math.sin(bAng) * (isEvo ? 880 : 700) * stats.projSpeedMult,
            radius: isEvo ? 6 : 4,
            damage: isEvo ? 36 : 14 + w.level * 7,
            pierce: isEvo ? 3 : 1,
            hitSet: new Set(),
            life: 0.85,
          });
        }
      }
      w.timer =
        (isEvo ? 0.22 : Math.max(0.25, 0.55 - w.level * 0.05)) * stats.cdMult;
    }
  }

  // ▼ 여기부터 추가 (궤도 플라즈마 구체 업데이트 및 넉백) ▼
  if (player.weapons.orb.level > 0) {
    const w = player.weapons.orb,
      isEvo = w.evolved;
    const orbCount = isEvo ? 6 : Math.min(5, 1 + w.level);
    const orbitRadius = (isEvo ? 115 : 85 + w.level * 7) * stats.areaMult;
    const orbRadius = (isEvo ? 16 : 10 + w.level * 1.0) * stats.areaMult;
    const rotSpeed = (isEvo ? 4.8 : 2.6 + w.level * 0.35) / stats.cdMult;
    const baseDmg = isEvo ? 42 : 15 + w.level * 7;
    const knockbackForce = isEvo ? 240 : 130 + w.level * 18;

    w.angle = (w.angle + rotSpeed * dt) % (Math.PI * 2);

    for (let i = 0; i < orbCount; i++) {
      const theta = w.angle + ((Math.PI * 2) / orbCount) * i;
      const ox = player.x + Math.cos(theta) * orbitRadius;
      const oy = player.y + Math.sin(theta) * orbitRadius - 8;

      if (Math.random() < (isEvo ? 0.45 : 0.2)) {
        spawnParticles(ox, oy, isEvo ? "#fb923c" : "#38bdf8", 1, 0.25);
      }

      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (e.hp <= 0) continue;
        if (!e.orbHitTimers) e.orbHitTimers = {};
        if (e.orbHitTimers[i] && e.orbHitTimers[i] > 0) {
          e.orbHitTimers[i] -= dt;
          continue;
        }

        if (Math.hypot(e.x - ox, e.y - oy) < orbRadius + e.radius) {
          e.orbHitTimers[i] = isEvo ? 0.16 : 0.25;
          const { val, isCrit } = calcDamage(baseDmg);
          e.hp -= val;
          e.hitFlash = 0.08;
          e.squash = 0.22;
          spawnFloatingText(
            e.x,
            e.y,
            isCrit ? `☀️${val}!` : val,
            isCrit ? "#facc15" : isEvo ? "#fb923c" : "#38bdf8",
            isCrit,
          );
          spawnParticles(e.x, e.y, isEvo ? "#fb923c" : "#38bdf8", 4);

          // 플레이어 바깥 방향으로 적 밀쳐내기 (넉백)
          const pushAngle = Math.atan2(e.y - player.y, e.x - player.x);
          const resist = e.isBoss ? 0.12 : 1.0;
          e.x += Math.cos(pushAngle) * knockbackForce * resist * 0.5;
          e.y += Math.sin(pushAngle) * knockbackForce * resist * 0.5;
        }
      }
    }
  }

  // ⚔️ 특별 스테이지 진행 중: 결계 이동 제한 + 일반 몹 스폰 정지 + 전멸 체크
  if (specialStageActive) {
    // 플레이어가 결투장 결계(620px) 밖으로 나가지 못하게 안쪽으로 제한
    const arenaDx = player.x - specialArenaX;
    const arenaDy = player.y - specialArenaY;
    const arenaDist = Math.hypot(arenaDx, arenaDy);
    const maxPlayerDist = SPECIAL_ARENA_RADIUS - player.radius;
    if (arenaDist > maxPlayerDist && arenaDist > 0) {
      player.x = specialArenaX + (arenaDx / arenaDist) * maxPlayerDist;
      player.y = specialArenaY + (arenaDy / arenaDist) * maxPlayerDist;
    }

    // 6대 보스가 모두 처치되었는지 확인 -> 클리어 시 일반 스테이지 복귀!
    const aliveSpecialBosses = enemies.filter((e) => e.isSpecialStageBoss && e.hp > 0);
    if (aliveSpecialBosses.length === 0) {
      specialStageActive = false;
      enemySpawnTimer = 1.0;
      playSFX("levelup");
      spawnFloatingText(
        player.x,
        player.y - 60,
        "🎉 SPECIAL STAGE CLEAR! 일반 스테이지 복귀! 🎉",
        "#4ade80",
        true,
      );
      screenShake = 14;
    }
  } else {
    // 일반 스테이지에서만 일반 몬스터 / 박쥐 / 모래골렘 스폰
    if ((enemySpawnTimer -= dt) <= 0) {
      let spawned = 1;
      if (enemies.length < 200) spawned = spawnEnemy(false) || 1;
      enemySpawnTimer = Math.max(0.16, 0.9 - elapsedTime * 0.01) * spawned;
    }

    if ((batSwarmTimer -= dt) <= 0) {
      spawnBatSwarm();
      batSwarmTimer = 25;
    }

    if (player.level >= 5 && (sandGolemTimer -= dt) <= 0) {
      spawnSandGolemSwarm();
      sandGolemTimer = 22;
    }
  }


  // 제미나이 코치로 부메랑 각자 타격 수정 여기부터

  // 현재 비행 중인 부메랑들이 각자 추격하고 있는 타겟들을 미리 수집 (중복 추격 방지)
  const claimedTargets = new Set();
  for (const b of bullets) {
    if (
      b.kind === "boomerang" &&
      !b.returning &&
      b.target &&
      b.target.hp > 0 &&
      !b.hitSet.has(b.target)
    ) {
      claimedTargets.add(b.target);
    }
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    if (isOutOfBounds(b)) {
      bullets.splice(i, 1);
      continue;
    } // ▼ 추가

    if ((b.life -= dt) <= 0) {
      if (b.kind === "blackholeOrb") {
        blackholes.push({
          x: b.x,
          y: b.y,
          pullRadius: b.pullRadius,
          life: b.duration,
          maxLife: b.duration,
          tickDmg: b.tickDmg,
          finalDmg: b.finalDmg,
          tickTimer: 0.25,
          angle: 0,
          isEvo: b.isEvo,
          level: b.level || 1,
        });
      }
      bullets.splice(i, 1);
      continue;
    }

    if (b.kind === "boomerang") {
      b.spin += (b.isEvo ? 22 : 16) * dt;
      if (b.rehitTimer > 0) b.rehitTimer -= dt;

      if (!b.returning) {
        if (!(b.rehitTimer > 0)) {
          if (
            !b.target ||
            b.target.hp <= 0 ||
            (b.hitSet.has(b.target) && b.rehitTimer === undefined)
          ) {
            const exclude = new Set([...b.hitSet, ...claimedTargets]);
            // 화면 내(X ±1000, Y ±500)에서: 1순위 안 겹치는 새 적 -> 2순위 안 맞은 새 적 -> 3순위 기피격 적 재타격
            b.target =
              getNearestEnemyInScreen(b.x, b.y, exclude) ||
              getNearestEnemyInScreen(b.x, b.y, b.hitSet) ||
              getNearestEnemyInScreen(b.x, b.y, null);
            if (b.target && !b.hitSet.has(b.target))
              claimedTargets.add(b.target);
          }

          if (b.target && b.target.hp > 0) {
            const desiredAng = Math.atan2(b.target.y - b.y, b.target.x - b.x);
            b.vx = Math.cos(desiredAng) * b.speed;
            b.vy = Math.sin(desiredAng) * b.speed;
          } else {
            b.returning = true;
            b.hitSet.clear();
          }
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;
        // 부메랑이 화면 범위(X ±1050, Y ±550) 밖으로 벗어나면 즉시 복귀
        if (
          !b.returning &&
          (Math.abs(b.x - player.x) > 1050 || Math.abs(b.y - player.y) > 550)
        ) {
          claimedTargets.delete(b.target);
          b.target = null;
          b.returning = true;
          b.hitSet.clear();
        }
      }
      if (b.returning) {
        const dx = player.x - b.x,
          dy = player.y - b.y,
          dist = Math.hypot(dx, dy);
        const retSpeed = b.speed * 1.25;
        if (dist <= Math.max(24, retSpeed * dt + 10)) {
          bullets.splice(i, 1);
          continue;
        }
        b.x += (dx / dist) * retSpeed * dt;
        b.y += (dy / dist) * retSpeed * dt;
      }
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (
          e.hp <= 0 ||
          Math.hypot(b.x - e.x, b.y - e.y) >= b.radius + e.radius
        )
          continue;
        if (!b.returning && b.hitSet.has(e) && !(b.rehitTimer <= 0)) continue;
        if (b.returning && b.hitSet.has(e)) continue;

        const { val, isCrit } = calcDamage(b.damage);
        e.hp -= val;
        e.hitFlash = 0.08;
        e.squash = 0.22;
        b.hitSet.add(e);
        spawnFloatingText(
          e.x,
          e.y,
          isCrit ? `🪃${val}!` : val,
          isCrit ? "#facc15" : b.color,
          isCrit,
        );
        spawnParticles(e.x, e.y, b.color, 4);

        if (!b.returning) {
          if (b.target === e) claimedTargets.delete(e);
          playSFX("boomerang");
          b.remainingHits--;
          if (b.remainingHits <= 0) {
            b.target = null;
            b.returning = true;
            b.hitSet.clear();
          } else {
            const exclude = new Set([...b.hitSet, ...claimedTargets]);
            const nextNew =
              getNearestEnemyInScreen(b.x, b.y, exclude) ||
              getNearestEnemyInScreen(b.x, b.y, b.hitSet);

            if (nextNew) {
              b.target = nextNew;
              b.rehitTimer = undefined;
              claimedTargets.add(nextNew);
            } else {
              const rehitTarget = getNearestEnemyInScreen(b.x, b.y, null);
              if (rehitTarget) {
                b.target = rehitTarget;
                b.rehitTimer = 0.14;
                const bounceAng =
                  Math.atan2(b.y - rehitTarget.y, b.x - rehitTarget.x) +
                  (Math.random() - 0.5) * 1.2;
                b.vx = Math.cos(bounceAng) * b.speed;
                b.vy = Math.sin(bounceAng) * b.speed;
              } else {
                b.returning = true;
                b.hitSet.clear();
              }
            }
          }
          break;
        }
      }
      continue;
    }
    // 제미나이 코치로 부메랑 각자 타격 수정 여기까지

    if (b.kind === "thrownHammer") {
      if (b.state === "flyOut") {
        // 목표 적이 살아있으면 실시간 위치 추적
        if (b.target && b.target.hp > 0) {
          b.destX = b.target.x;
          b.destY = b.target.y;
        }
        const dx = b.destX - b.x,
          dy = b.destY - b.y;
        const dist = Math.hypot(dx, dy);
        const step = b.speed * dt;
        b.spin += 26 * dt;

        if (dist <= step + 14) {
          // 목표 지점 도착 -> 거대화 + 360도 회전 시작
          b.x = b.destX;
          b.y = b.destY;
          b.state = "spinning";
          b.spinTimer = 0;
          b.baseSpin = b.spin;
          screenShake = Math.min(8, screenShake + (b.isEvo ? 4.5 : 2.5));
          playSFX("hammer");
          spawnParticles(
            b.x,
            b.y,
            b.isEvo ? "#facc15" : "#38bdf8",
            b.isEvo ? 16 : 10,
            1.2,
          );

          // ▼ 착탄 순간 범위 내 적 탐색 후 최대 maxHits마리까지 균등 데미지 적용 ▼
          const candidates = [];
          for (const e of enemies) {
            if (e.hp <= 0) continue;
            const d = Math.hypot(e.x - b.x, e.y - b.y);
            if (d <= b.aoeRadius + e.radius) candidates.push({ e, d });
          }

          candidates.sort((a, c) => {
            if (a.e.isBoss !== c.e.isBoss) return a.e.isBoss ? -1 : 1;
            return a.d - c.d;
          });

          const targets = candidates.slice(0, b.maxHits);

          if (targets.length > 0) {
            const splitBaseDmg = b.totalDamage / targets.length; // 맞은 적 개체수로 균등 분배
            for (const { e } of targets) {
              b.hitSet.add(e);
              const { val, isCrit } = calcDamage(splitBaseDmg);
              e.hp -= val;
              e.hitFlash = 0.12;
              e.squash = 0.32;
              // 회전 중심 바깥쪽으로 살짝 밀어냄
              const pdx = e.x - b.x,
                pdy = e.y - b.y,
                pdist = Math.hypot(pdx, pdy);
              const knock = e.isBoss ? 8 : b.isEvo ? 42 : 28;
              if (pdist > 0) {
                e.x += (pdx / pdist) * knock;
                e.y += (pdy / pdist) * knock;
              }
              spawnFloatingText(
                e.x,
                e.y,
                isCrit ? `⚡${val}!` : val,
                isCrit ? "#facc15" : "#38bdf8",
                isCrit,
              );
              spawnParticles(e.x, e.y, b.isEvo ? "#facc15" : "#38bdf8", 5);
            }
          }
        } else {
          b.x += (dx / dist) * step;
          b.y += (dy / dist) * step;
        }
      } else if (b.state === "spinning") {
        b.spinTimer += dt;
        const progress = Math.min(1, b.spinTimer / b.spinDuration);
        // 실제 타격 범위(slamRadius) 증가 비율과 동일하게 확대 배율 계산
        const baseRange = 115 + 12; // Lv.1 기준 범위(127)
        const currentRange = b.isEvo
          ? 215
          : 115 + player.weapons.hammer.level * 12;
        const maxScale = 2.0 * (currentRange / baseRange) * stats.areaMult;
        b.scaleMult =
          1.0 + Math.sin(progress * Math.PI * 0.85) * (maxScale - 1.0);

        // 정확히 360도(2π) 1바퀴 회전
        b.spin = b.baseSpin + progress * Math.PI * 2;

        if (progress >= 1) {
          b.state = "returning";
          b.scaleMult = 1.0;
        }
      } else if (b.state === "returning") {
        // 부메랑처럼 영웅에게 회전하며 복귀
        b.spin += 24 * dt;
        const dx = player.x - b.x,
          dy = player.y - b.y,
          dist = Math.hypot(dx, dy);
        const retSpeed = b.speed * 1.25;
        if (dist <= Math.max(26, retSpeed * dt + 10)) {
          bullets.splice(i, 1);
          continue;
        }
        b.x += (dx / dist) * retSpeed * dt;
        b.y += (dy / dist) * retSpeed * dt;
      }
      continue;
    }

    if (b.kind === "missile") {
      if (!b.target || b.target.hp <= 0)
        b.target = getNearestEnemy(b.x, b.y, null, b.isEvo ? 720 : 360);

      if (b.target && b.target.hp > 0) {
        const desiredAng = Math.atan2(b.target.y - b.y, b.target.x - b.x);
        const curAng = Math.atan2(b.vy, b.vx);
        const diff = Math.atan2(
          Math.sin(desiredAng - curAng),
          Math.cos(desiredAng - curAng),
        );
        const nextAng =
          curAng + Math.sign(diff) * Math.min(Math.abs(diff), b.turnRate * dt);
        b.vx = Math.cos(nextAng) * b.speed;
        b.vy = Math.sin(nextAng) * b.speed;
      }

      const tailX = b.x - Math.cos(Math.atan2(b.vy, b.vx)) * b.radius * 0.9;
      const tailY = b.y - Math.sin(Math.atan2(b.vy, b.vx)) * b.radius * 0.9;
      spawnParticles(tailX, tailY, b.isEvo ? "#f97316" : "#facc15", 1, 0.2); // ◀ 미사일 노즐에서 뿜어져 나오는 불꽃 꼬리
      if (Math.random() < 0.55)
        spawnParticles(tailX, tailY, b.isEvo ? "#fef08a" : "#e2e8f0", 1, 0.35); // ◀ 뒤로 퍼지는 연기 구름
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;
    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (
        b.hitSet.has(e) ||
        Math.hypot(b.x - e.x, b.y - e.y) >= b.radius + e.radius
      )
        continue;
      const { val, isCrit } = calcDamage(b.damage);
      e.hp -= val;
      e.hitFlash = 0.08;
      e.squash = 0.2;
      b.hitSet.add(e);
      spawnFloatingText(
        e.x,
        e.y,
        isCrit ? `${val}!` : val,
        isCrit ? "#facc15" : b.color || "#e0f2fe",
        isCrit,
      );
      spawnParticles(b.x, b.y, b.color || "#38bdf8", 3);

      if (b.kind === "missile") {
        playSFX("firework");
        spawnFireworkEffect(b.x, b.y, b.isEvo);
        explosions.push({
          x: b.x,
          y: b.y,
          maxRadius: b.expRadius,
          color: b.isEvo ? "249, 115, 22" : "244, 63, 94",
          life: 0.26,
          maxLife: 0.26,
        });
        for (const other of enemies) {
          if (
            other !== e &&
            other.hp > 0 &&
            Math.hypot(other.x - b.x, other.y - b.y) <=
              b.expRadius + other.radius
          ) {
            const splash = Math.round(val * 0.7);
            other.hp -= splash;
            other.hitFlash = 0.08;
            spawnFloatingText(
              other.x,
              other.y,
              splash,
              b.isEvo ? "#fdba74" : "#fda4af",
              false,
            );
          }
        }
      }

      if (b.kind === "blackholeOrb") {
        blackholes.push({
          x: b.x,
          y: b.y,
          pullRadius: b.pullRadius,
          life: b.duration,
          maxLife: b.duration,
          tickDmg: b.tickDmg,
          finalDmg: b.finalDmg,
          tickTimer: 0.25,
          angle: 0,
          isEvo: b.isEvo,
          level: b.level || 1,
        });
      }

      if (--b.pierce <= 0) {
        bullets.splice(i, 1);
        break;
      }
    }
  }

  // 중력 블랙홀 특이점 흡인 및 최종 폭발 업데이트
  for (let i = blackholes.length - 1; i >= 0; i--) {
    const bh = blackholes[i];
    if (isOutOfBounds(bh)) {
      blackholes.splice(i, 1);
      continue;
    } // ▼ 추가
    bh.life -= dt;
    bh.angle += (bh.isEvo ? 9.5 : 6.5) * dt;
    bh.tickTimer -= dt;
    const doTick = bh.tickTimer <= 0;
    if (doTick) bh.tickTimer = bh.isEvo ? 0.22 : 0.3;

    if (Math.random() < (bh.isEvo ? 0.5 : 0.3)) {
      const rAng = Math.random() * Math.PI * 2;
      const rDist = bh.pullRadius * (0.4 + Math.random() * 0.6);
      particles.push({
        x: bh.x + Math.cos(rAng) * rDist,
        y: bh.y + Math.sin(rAng) * rDist,
        vx: -Math.cos(rAng) * 140,
        vy: -Math.sin(rAng) * 140,
        life: 0.25,
        maxLife: 0.25,
        color: bh.isEvo ? "#e879f9" : "#818cf8",
        size: 2.5,
      });
    }

    for (const e of enemies) {
      if (e.hp <= 0) continue;
      const dx = bh.x - e.x,
        dy = bh.y - e.y;
      const dist = Math.hypot(dx, dy);
      if (dist < bh.pullRadius + e.radius) {
        const resist = e.isBoss ? 0.2 : 1.0;
        const pullStrength = (bh.isEvo ? 230 : 155) * resist;
        if (dist > 8) {
          const swirlAng = Math.atan2(dy, dx) + 0.45;
          e.x += Math.cos(swirlAng) * pullStrength * dt;
          e.y += Math.sin(swirlAng) * pullStrength * dt;
        }
        if (doTick) {
          const { val, isCrit } = calcDamage(bh.tickDmg);
          e.hp -= val;
          e.hitFlash = 0.06;
          // spawnFloatingText(e.x, e.y, isCrit ? `${val}!` : val, bh.isEvo ? '#f0abfc' : '#a5b4fc', isCrit);
        }
      }
    }

    if (bh.life <= 0) {
      explosions.push({
        x: bh.x,
        y: bh.y,
        maxRadius: bh.pullRadius * 0.95,
        color: bh.isEvo ? "192, 132, 252" : "129, 140, 248",
        life: 0.35,
        maxLife: 0.35,
      });
      spawnParticles(
        bh.x,
        bh.y,
        bh.isEvo ? "#e879f9" : "#818cf8",
        bh.isEvo ? 22 : 14,
        1.4,
      );
      if (bh.isEvo) screenShake = Math.max(screenShake, 6);

      for (const e of enemies) {
        if (
          e.hp > 0 &&
          Math.hypot(e.x - bh.x, e.y - bh.y) <= bh.pullRadius + e.radius
        ) {
          const { val, isCrit } = calcDamage(bh.finalDmg);
          e.hp -= val;
          e.hitFlash = 0.14;
          e.squash = 0.35;
          spawnFloatingText(
            e.x,
            e.y,
            isCrit ? `💥${val}!` : val,
            "#facc15",
            true,
          );
        }
      }
      blackholes.splice(i, 1);
    }
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const eb = enemyBullets[i];
    if (isOutOfBounds(eb)) {
      enemyBullets.splice(i, 1);
      continue;
    } // ▼ 추가
    eb.x += eb.vx * dt;
    eb.y += eb.vy * dt;
    if ((eb.life -= dt) <= 0) {
      enemyBullets.splice(i, 1);
      continue;
    }
    if (
      Math.hypot(eb.x - player.x, eb.y - player.y) <
      eb.radius + player.radius - 4
    ) {
      if (eb.shape === "mud") {
        // 흙덩이: 진흙 파편이 여러 갈래로 갈라지며 튀는 효과
        spawnParticles(eb.x, eb.y, "#92400e", 14, 1.35);
        spawnParticles(eb.x, eb.y, "#451a03", 8, 1.0);
      } else if (eb.shape === "snowball") {
        // 눈뭉치: 하얀 눈가루와 얼음 파편이 튀는 효과
        spawnParticles(eb.x, eb.y, "#ffffff", 14, 1.35);
        spawnParticles(eb.x, eb.y, "#bae6fd", 8, 1.0);
      } else if (eb.shape === "poisonBubble") {
        // 물풍선: 물방울이 터지며 독가스가 퍼지는 효과
        explosions.push({
          x: eb.x,
          y: eb.y,
          maxRadius: 32,
          color: "52, 211, 153",
          life: 0.22,
          maxLife: 0.22,
        });
        spawnParticles(eb.x, eb.y, "#34d399", 12, 1.25);
        spawnParticles(eb.x, eb.y, "#a855f7", 10, 0.9);
      } else if (eb.shape === "blueFire") {
        // 푸른 도깨비불 피격: 3초간 푸른 불꽃 화상 부여
        player.blueBurnTimer = 3.0;
        player.blueBurnTick = 1.0;
        player.blueBurnDmg = Math.max(4, Math.round(eb.damage * 0.25));
        spawnParticles(player.x, player.y, "#38bdf8", 18, 1.3);
        spawnFloatingText(
          player.x,
          player.y - 28,
          "🔥 도깨비불 화상! (3초)",
          "#38bdf8",
          true,
        );
      }
      damagePlayer(eb.damage);
      enemyBullets.splice(i, 1);
    }
  }

  // 푸른 도깨비불 3초 지속 화상 데미지 및 불꽃 입자
  if (player.blueBurnTimer > 0) {
    player.blueBurnTimer -= dt;
    player.blueBurnTick -= dt;
    if (Math.random() < 0.5) {
      spawnParticles(
        player.x + (Math.random() - 0.5) * 26,
        player.y + (Math.random() - 0.5) * 26,
        Math.random() < 0.5 ? "#0ea5e9" : "#bae6fd",
        1,
        0.75,
      );
    }
    if (player.blueBurnTick <= 0) {
      player.blueBurnTick = 1.0;
      player.hp = Math.max(1, player.hp - player.blueBurnDmg);
      spawnFloatingText(
        player.x,
        player.y - 20,
        `🔥-${player.blueBurnDmg}`,
        "#38bdf8",
        false,
      );
      updateHUD();
    }
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];

    if (isOutOfBounds(e)) {
      if (e.isBoss) {
        e.x = Math.max(player.x - 4000, Math.min(player.x + 4000, e.x));
        e.y = Math.max(player.y - 4000, Math.min(player.y + 4000, e.y));
      } else {
        enemies.splice(i, 1);
        continue;
      }
    }

    if (e.hitFlash > 0) e.hitFlash -= dt;
    if (e.squash > 0) e.squash = Math.max(0, e.squash - 2.2 * dt);
    e.animPhase += dt * (e.type === "bat" ? 18 : 8);

    if (e.hp <= 0) {
      kills++;
      spawnParticles(
        e.x,
        e.y,
        e.isBoss ? "#facc15" : e.type === "slime" ? "#4ade80" : "#f87171",
        e.isBoss ? 26 : 10,
      );
      if (e.isKingBoss) {
        const halfXp = Math.round(player.nextXp * 0.15);
        gems.push({
          x: e.x,
          y: e.y,
          value: halfXp,
          magnetized: false,
          isMega: true,
        });
        spawnFloatingText(
          e.x,
          e.y - 25,
          `👑 왕보석 (+${halfXp} XP)!`,
          "#e879f9",
          true,
        );
      } else if (e.isBoss) {
        hitstopTimer = 0.045;
        fieldItems.push({ x: e.x, y: e.y, kind: "chest", bob: 0 });
      } else {
        gems.push({
          x: e.x,
          y: e.y,
          value: e.xpValue * stats.xpMult,
          magnetized: false,
        });
        const r = Math.random();
        if (r < 0.035)
          fieldItems.push({
            x: e.x + 8,
            y: e.y,
            kind: r < 0.015 ? "heal" : r < 0.026 ? "magnet" : "bomb",
            bob: 0,
          });
      }
      enemies.splice(i, 1);
      continue;
    }

    const dx = player.x - e.x,
      dy = player.y - e.y,
      dist = Math.hypot(dx, dy),
      angle = Math.atan2(dy, dx);
    if (e.type === "skeleton") {
      if (dist > 260) {
        e.x += Math.cos(angle) * e.speed * dt;
        e.y += Math.sin(angle) * e.speed * dt;
      }
      if ((e.attackTimer -= dt) <= 0 && dist < 450) {
        enemyBullets.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(angle) * 200,
          vy: Math.sin(angle) * 200,
          radius: 10,
          damage: e.damage,
          life: 2.3,
          shape: "star",
        });
        e.attackTimer = 4.0;
      }
    } else if (e.type === "snowman") {
      e.x += Math.cos(angle) * e.speed * dt;
      e.y += Math.sin(angle) * e.speed * dt;
      if ((e.attackTimer -= dt) <= 0 && dist < 420) {
        enemyBullets.push({
          x: e.x,
          y: e.y - 4,
          vx: Math.cos(angle) * 195,
          vy: Math.sin(angle) * 195,
          radius: 10,
          damage: e.damage,
          life: 2.6,
          shape: "snowball",
        });
        e.attackTimer = 4.5 + Math.random() * 1.5;
      }
    } else if (e.type === "golem") {
      e.x += Math.cos(angle) * e.speed * dt;
      e.y += Math.sin(angle) * e.speed * dt;
      if ((e.attackTimer -= dt) <= 0 && dist < 440) {
        enemyBullets.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(angle) * 180,
          vy: Math.sin(angle) * 180,
          radius: 13,
          damage: e.damage,
          life: 3.0,
          shape: "mud",
        });
        e.attackTimer = 6.0;
      }
    } else if (e.type === "ghost") {
      e.x += Math.cos(angle) * e.speed * dt;
      e.y += Math.sin(angle) * e.speed * dt;
      if ((e.attackTimer -= dt) <= 0 && dist < 460) {
        enemyBullets.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(angle) * 170,
          vy: Math.sin(angle) * 170,
          radius: 12,
          damage: e.damage,
          life: 3.2,
          shape: "poisonBubble",
        });
        e.attackTimer = 8.0;
      }
    } else if (e.type === "dokkaebi" || e.isDokkaebiBoss) {
      e.x += Math.cos(angle) * e.speed * dt;
      e.y += Math.sin(angle) * e.speed * dt;
      if ((e.attackTimer -= dt) <= 0 && dist < 480) {
        if (e.isDokkaebiBoss) {
          // 청도깨비 대왕: 부채꼴 3갈래 푸른 도깨비불 발사
          for (const offset of [-0.26, 0, 0.26]) {
            const shotAng = angle + offset;
            enemyBullets.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(shotAng) * 210,
              vy: Math.sin(shotAng) * 210,
              radius: 13,
              damage: Math.round(e.damage * 0.9),
              life: 3.5,
              shape: "blueFire",
            });
          }
          e.attackTimer = 4.2;
        } else {
          enemyBullets.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(angle) * 160,
            vy: Math.sin(angle) * 160,
            radius: 11,
            damage: e.damage,
            life: 3.5,
            shape: "blueFire",
          });
          e.attackTimer = 9.0;
        }
      }
    } else if (e.type === "kingBoss") {
      if (e.slamState === undefined) {
        e.slamState = "walk"; // walk -> charge -> rise -> fall -> recover
        e.slamTimer = 3.0;
        e.slamJumpY = 0;
        e.slamSquash = 0;
        e.slamTargetX = e.x;
        e.slamTargetY = e.y;
      }

      e.slamTimer -= dt;

      if (e.slamState === "walk") {
        const moveSpeed =
          e.speed * (0.35 + 1.35 * Math.abs(Math.sin(e.animPhase * 1.15)));
        e.x += Math.cos(angle) * moveSpeed * dt;
        e.y += Math.sin(angle) * moveSpeed * dt;
        e.slamJumpY = -Math.abs(Math.sin(e.animPhase * 1.15)) * 18;
        e.slamSquash = Math.cos(e.animPhase * 2.3) * 0.065;

        // 사거리(420px) 내 진입 + 쿨타임 완료 시 점프 찍기 준비
        if (e.slamTimer <= 0 && dist < 420) {
          e.slamState = "charge";
          e.slamTimer = 0.85;
          e.slamTargetX = player.x;
          e.slamTargetY = player.y;
        }
      } else if (e.slamState === "charge") {
        // 1단계: 몸을 납작하게 웅크리며 붉은 경고 장판 표시
        e.slamJumpY = 0;
        e.slamSquash = -0.22 + Math.sin(e.animPhase * 35) * 0.03;
        if (e.slamTimer <= 0) {
          e.slamState = "rise";
          e.slamTimer = 0.4;
          e.slamStartX = e.x;
          e.slamStartY = e.y;
        }
      } else if (e.slamState === "rise") {
        // 2단계: 하늘 높이 도약
        const p = 1 - Math.max(0, e.slamTimer) / 0.4;
        const easeOut = 1 - Math.pow(1 - p, 2);
        e.x = e.slamStartX + (e.slamTargetX - e.slamStartX) * easeOut;
        e.y = e.slamStartY + (e.slamTargetY - e.slamStartY) * easeOut;
        e.slamJumpY = -270 * easeOut;
        e.slamSquash = 0.18;
        if (e.slamTimer <= 0) {
          e.slamState = "fall";
          e.slamTimer = 0.22;
        }
      } else if (e.slamState === "fall") {
        // 3단계: 고속 낙하 & 쿵! 착지
        const p = 1 - Math.max(0, e.slamTimer) / 0.22;
        e.slamJumpY = -270 * (1 - p * p);
        e.slamSquash = 0.22 * (1 - p);

        if (e.slamTimer <= 0) {
          e.slamJumpY = 0;
          e.slamState = "recover";
          e.slamTimer = 0.55;
          screenShake = Math.max(screenShake, 14);
          playSFX("explosion");

          bossShockwaves.push({
            x: e.x,
            y: e.y,
            radius: 15,
            maxRadius: 125,
            alpha: 0.95,
          });

          // 충격파 범위(145px) 안쪽 피격 판정 (대시 중이거나 무적이면 회피)
          const hitDist = Math.hypot(player.x - e.x, player.y - e.y);
          if (hitDist < 125 && player.dashTimer <= 0) {
            damagePlayer(Math.round(e.damage * 1.25));
          }
        }
      } else if (e.slamState === "recover") {
        // 4단계: 착지 젤리 출렁임 반동
        const p = Math.max(0, e.slamTimer) / 0.55;
        e.slamJumpY = 0;
        e.slamSquash = -Math.sin(p * Math.PI * 2.5) * 0.24 * p;

        if (e.slamTimer <= 0) {
          e.slamState = "walk";
          e.slamTimer = 4.2;
        }
      }
    } else if (e.type === "pumpkinBoss") {
      if (e.dashState === undefined) {
        e.dashState = "walk"; // walk -> charge -> dash -> stun
        e.dashTimer = 2.8;
        e.dashAngle = 0;
        e.dashStartX = e.x;
        e.dashStartY = e.y;
        e.dashEndX = e.x;
        e.dashEndY = e.y;
      }

      e.dashTimer -= dt;

      if (e.dashState === "walk") {
        e.x += Math.cos(angle) * e.speed * dt;
        e.y += Math.sin(angle) * e.speed * dt;

        if (e.dashTimer <= 0 && dist < 460) {
          e.dashState = "charge";
          e.dashTimer = 1.05;
          e.dashAngle = angle;
          e.dashStartX = e.x;
          e.dashStartY = e.y;
          const dashDist = 480;
          e.dashEndX = e.x + Math.cos(angle) * dashDist;
          e.dashEndY = e.y + Math.sin(angle) * dashDist;
        }
      } else if (e.dashState === "charge") {
        if (e.dashTimer <= 0) {
          e.dashState = "dash";
          e.dashTimer = 0.34;
          playSFX("dash");
        }
      } else if (e.dashState === "dash") {
        const p = 1 - Math.max(0, e.dashTimer) / 0.34;
        const ease = 1 - Math.pow(1 - p, 2);
        e.x = e.dashStartX + (e.dashEndX - e.dashStartX) * ease;
        e.y = e.dashStartY + (e.dashEndY - e.dashStartY) * ease;

        if (dist < player.radius + e.radius + 6 && player.dashTimer <= 0) {
          damagePlayer(Math.round(e.damage * 1.35));
        }

        if (e.dashTimer <= 0) {
          e.dashState = "stun";
          e.dashTimer = 1.3;
          screenShake = Math.max(screenShake, 8);
        }
      } else if (e.dashState === "stun") {
        if (e.dashTimer <= 0) {
          e.dashState = "walk";
          e.dashTimer = 3.8;
        }
      }
    } else if (e.type === "mushroomBoss") {
      if (e.throwState === undefined) {
        e.throwState = "walk";
        e.throwTimer = 2.6;
        e.throwAngle = 0;
      }

      e.throwTimer -= dt;

      if (e.throwState === "walk") {
        const moveSpeed =
          e.speed * (0.75 + 0.35 * Math.abs(Math.sin(e.animPhase * 1.3)));
        e.x += Math.cos(angle) * moveSpeed * dt;
        e.y += Math.sin(angle) * moveSpeed * dt;

        if (e.throwTimer <= 0 && dist < 480) {
          e.throwState = "charge";
          e.throwTimer = 0.85;
          e.throwAngle = angle;
        }
      } else if (e.throwState === "charge") {
        if (e.throwTimer <= 0) {
          e.throwState = "cooldown";
          e.throwTimer = 1.4;
          playSFX("shoot");

          for (const offset of [-0.32, 0, 0.32]) {
            const shotAng = e.throwAngle + offset;
            bossProjectiles.push({
              x: e.x,
              y: e.y - 10,
              vx: Math.cos(shotAng) * 340,
              vy: Math.sin(shotAng) * 340,
              rot: Math.random() * Math.PI * 2,
              life: 2.2,
              radius: 13,
              damage: Math.round(e.damage * 1.15),
            });
          }
        }
      } else if (e.throwState === "cooldown") {
        e.x += Math.cos(angle) * (e.speed * 0.6) * dt;
        e.y += Math.sin(angle) * (e.speed * 0.6) * dt;

        if (e.throwTimer <= 0) {
          e.throwState = "walk";
          e.throwTimer = 2.6;
        }
      }
    } else if (e.type === "batBoss") {
      e.x += Math.cos(angle) * e.speed * dt;
      e.y += Math.sin(angle) * e.speed * dt;

      if ((e.attackTimer -= dt) <= 0 && dist < 480) {
        const spreadAngles = [-0.36, -0.18, 0, 0.18, 0.36]; // 부채꼴 5갈래
        for (const offset of spreadAngles) {
          const ang = angle + offset;
          enemyBullets.push({
            x: e.x + Math.cos(angle) * 18,
            y: e.y + Math.sin(angle) * 18,
            vx: Math.cos(ang) * 230,
            vy: Math.sin(ang) * 230,
            angle: ang,
            radius: 11,
            damage: 18,
            life: 2.6,
            shape: "batSonar",
          });
        }
        e.attackTimer = 3.2;
      }
    } else {
      const moveSpeed =
        e.type === "slime"
          ? e.speed * (0.7 + 0.5 * Math.abs(Math.sin(e.animPhase)))
          : e.type === "wingSlime"
            ? e.speed * (0.5 + 1.1 * Math.abs(Math.sin(e.animPhase * 1.4)))
            : e.speed;
      e.x += Math.cos(angle) * moveSpeed * dt;
      e.y += Math.sin(angle) * moveSpeed * dt;
    }

    // 공중에 높이 떠 있거나 착지 반동(rise/fall/recover) 중에는 몸통 접촉 판정 제외
    const isHighInAir =
      (e.type === "kingBoss" &&
        (e.slamState === "rise" ||
          e.slamState === "fall" ||
          e.slamState === "recover")) ||
      (e.type === "pumpkinBoss" && e.dashState === "stun");

    if (!isHighInAir && dist < player.radius + e.radius - 4)
      damagePlayer(e.damage);
  }

  for (let i = fieldItems.length - 1; i >= 0; i--) {
    const item = fieldItems[i];
    if (isOutOfBounds(item)) {
      fieldItems.splice(i, 1);
      continue;
    } // ▼ 추가

    item.bob += dt * 5;
    if (
      Math.hypot(player.x - item.x, player.y - item.y) <=
      stats.pickupRadius + (item.kind === "chest" ? 22 : 16)
    ) {
      if (item.kind === "heal") {
        const healAmt = Math.round(player.maxHp * 0.35);
        player.hp = Math.min(player.maxHp, player.hp + healAmt);
        playSFX("heal");
        spawnFloatingText(
          player.x,
          player.y - 20,
          `❤️ +${healAmt} 회복!`,
          "#86efac",
          true,
        );
        spawnParticles(item.x, item.y, "#86efac", 14);
      } else if (item.kind === "magnet") {
        gems.forEach((g) => (g.magnetized = true));
        playSFX("magnet");
        spawnFloatingText(
          player.x,
          player.y - 20,
          "🧲 초강력 자석 발동!",
          "#67e8f9",
          true,
        );
        spawnParticles(item.x, item.y, "#67e8f9", 16);
      } else if (item.kind === "bomb") {
        screenShake = 15;
        hitstopTimer = 0.04;
        explosions.push({
          x: player.x,
          y: player.y,
          maxRadius: 480,
          color: "253, 224, 71",
          life: 0.4,
          maxLife: 0.4,
        });
        enemies.forEach((e) => {
          if (Math.hypot(e.x - player.x, e.y - player.y) < 550) {
            e.hp -= e.isBoss ? 450 : 99999;
            e.hitFlash = 0.2;
          }
        });

        playSFX("explosion");
        spawnFloatingText(
          player.x,
          player.y - 25,
          "💣 전술 핵폭탄 투하!",
          "#fef08a",
          true,
        );
      } else if (item.kind === "chest") {
        fieldItems.splice(i, 1);
        openTreasureChest();
        return;
      }
      fieldItems.splice(i, 1);
    }
  }
  // 거리 1000 밖에 보석이 50개 이상 쌓이면 가장 오래된 50개를 왕보석 1개로 합치기
  const farGems = [];
  for (let i = 0; i < gems.length; i++) {
    if (Math.hypot(player.x - gems[i].x, player.y - gems[i].y) > 1000) {
      farGems.push(gems[i]);
    }
  }
  if (farGems.length >= 50) {
    const toMerge = farGems.slice(0, 50); // 가장 오래된 50개 선택
    const totalValue = toMerge.reduce((sum, g) => sum + g.value, 0);
    const target = toMerge[toMerge.length - 1]; // 50번째 보석 위치
    const mergeSet = new Set(toMerge);

    for (let i = gems.length - 1; i >= 0; i--) {
      if (mergeSet.has(gems[i])) gems.splice(i, 1);
    }
    gems.push({
      x: target.x,
      y: target.y,
      value: totalValue,
      magnetized: false,
      isMega: true,
    });
  }

  for (let i = gems.length - 1; i >= 0; i--) {
    const g = gems[i];
    const dist = Math.hypot(player.x - g.x, player.y - g.y);

    if (dist < stats.magnetRange) g.magnetized = true;
    if (g.magnetized) {
      const a = Math.atan2(player.y - g.y, player.x - g.x);
      g.x += Math.cos(a) * 540 * dt;
      g.y += Math.sin(a) * 540 * dt;
    }
    if (dist <= stats.pickupRadius + 8) {
      player.xp += g.value;
      playSFX("gem");
      gems.splice(i, 1);

      if (player.xp >= player.nextXp) {
        player.xp -= player.nextXp;
        player.level++;
        player.nextXp = Math.round(player.nextXp * 1.25 + 10);
        // 레벨업에 필요한 경험치 수식
        triggerLevelUp();
      }
    }
  }

  [slashEffects, lightningBolts, explosions, afterimages, orbitalBeams].forEach(
    (arr) => {
      for (let i = arr.length - 1; i >= 0; i--) {
        if (
          (arr[i].life -= dt) <= 0 ||
          (arr[i].x !== undefined && isOutOfBounds(arr[i]))
        )
          arr.splice(i, 1);
      }
    },
  );
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.isFirework) {
      p.vx *= Math.pow(0.08, dt);
      p.vy = p.vy * Math.pow(0.08, dt) + 140 * dt;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if ((p.life -= dt) <= 0 || isOutOfBounds(p)) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 40 * dt;
    if ((ft.life -= dt) <= 0 || isOutOfBounds(ft)) floatingTexts.splice(i, 1);
  }

  updateHUD();
}
function damagePlayer(amount) {
  if (player.invulnTimer > 0) return;
  player.hp -= amount;
  Object.assign(player, {
    invulnTimer: 0.45,
    hurtTimer: 0.25,
    squashX: 0.75,
    squashY: 1.28,
  });
  screenShake = 9;
  playSFX("hurt");
  spawnParticles(player.x, player.y, "#ef4444", 10);
  spawnFloatingText(player.x, player.y - 10, `-${amount}`, "#ef4444", true);
  if (player.hp <= 0) {
    gameState = "GAMEOVER";
    ui.finalStats.textContent = `영웅: ${HERO_PRESETS[player.hero].name} | 생존 시간: ${ui.timeDisplay.textContent} | 처치 수: ${kills} | 달성 레벨: ${player.level}`;
    ui.gameOverScreen.classList.remove("hidden");
  }
}

const drawHunter = (...args) => drawHunterOn(ctx, ...args, true);

function drawPolyOn(tCtx, pts, fill, stroke = null, lw = 0, close = true) {
  tCtx.beginPath();
  tCtx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) tCtx.lineTo(pts[i][0], pts[i][1]);
  if (close) tCtx.closePath();
  if (fill) {
    tCtx.fillStyle = fill;
    tCtx.fill();
  }
  if (stroke) {
    tCtx.strokeStyle = stroke;
    tCtx.lineWidth = lw;
    tCtx.stroke();
  }
}
const drawPoly = (...args) => drawPolyOn(ctx, ...args);

function drawSharpCrescent(
  baseAngle,
  arc,
  radius,
  thickness,
  sweepDir,
  progress,
  colorRgb,
  alpha,
) {
  const startAng = baseAngle - (arc / 2) * sweepDir;
  const curSpan = arc * Math.min(1, progress * 1.45) * sweepDir;
  const endAng = startAng + curSpan,
    midAng = startAng + curSpan * 0.55;
  const ccw = sweepDir < 0,
    rOut = radius * (0.94 + progress * 0.08),
    rIn = Math.max(12, rOut - thickness * (1 - progress * 0.35));
  ctx.beginPath();
  ctx.arc(0, 0, rOut, startAng, endAng, ccw);
  ctx.quadraticCurveTo(
    Math.cos(midAng) * rIn,
    Math.sin(midAng) * rIn,
    Math.cos(startAng) * rOut,
    Math.sin(startAng) * rOut,
  );
  ctx.closePath();
  ctx.fillStyle = `rgba(${colorRgb}, ${alpha * 0.65})`;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, rOut * 0.98, startAng + curSpan * 0.15, endAng, ccw);
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
  ctx.lineWidth = 2.5 * (1 - progress * 0.5);
  ctx.stroke();
}

function drawFieldItem(item) {
  const yOff = Math.sin(item.bob) * 4,
    pulse = 0.9 + Math.sin(item.bob * 1.4) * 0.12;
  ctx.save();
  ctx.translate(item.x, item.y + yOff);
  const auraMap = {
    chest: [
      "rgba(254, 240, 138, 0.32)",
      "rgba(255, 255, 255, 0.22)",
      "#fef08a",
      29,
      21,
      2.5,
    ],
    heal: [
      "rgba(134, 239, 172, 0.36)",
      "rgba(255, 255, 255, 0.22)",
      "#bbf7d0",
      22,
      16,
      2,
    ],
    magnet: [
      "rgba(103, 232, 249, 0.38)",
      "rgba(224, 242, 254, 0.24)",
      "#a5f3fc",
      22,
      16,
      2,
    ],
    bomb: [
      "rgba(253, 224, 71, 0.38)",
      "rgba(254, 249, 195, 0.24)",
      "#fef08a",
      22,
      16,
      2,
    ],
  };
  const [c1, c2, strokeCol, r1, r2, lw] = auraMap[item.kind];
  ctx.fillStyle = c1;
  ctx.beginPath();
  ctx.arc(0, 0, r1 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c2;
  ctx.beginPath();
  ctx.arc(0, 0, r2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = lw;
  ctx.stroke();
  if (item.kind === "chest") {
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.roundRect(-14, -4, 28, 16, 3);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.roundRect(-15, -13, 30, 10, 4);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(-10, -13, 3, 25);
    ctx.fillRect(7, -13, 3, 25);
    ctx.beginPath();
    ctx.roundRect(-3.5, -6, 7, 8, 2);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-1.2, -3.5, 2.4, 3);
    drawPoly(
      [
        [15, -18],
        [16.5, -14.5],
        [20, -13],
        [16.5, -11.5],
        [15, -8],
        [13.5, -11.5],
        [10, -13],
        [13.5, -14.5],
      ],
      "#fff",
    );
  } else if (item.kind === "heal") {
    ctx.save();
    ctx.rotate(-0.55);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.roundRect(-12, -2.5, 12, 5, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-12, -2.5, 3, 0, Math.PI * 2);
    ctx.arc(-12, 2.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.ellipse(4, 0, 9.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fecdd3";
    ctx.beginPath();
    ctx.ellipse(5, -2.5, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#86efac";
    ctx.fillRect(8, -12, 7, 2.5);
    ctx.fillRect(10.25, -14.25, 2.5, 7);
  } else if (item.kind === "magnet") {
    ctx.lineCap = "butt";
    ctx.strokeStyle = "#ff4d6d";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -1, 7.5, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = "#ff4d6d";
    ctx.fillRect(-10, -6, 5, 6);
    ctx.fillRect(5, -6, 5, 6);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-10, -10, 5, 4.5);
    ctx.fillRect(5, -10, 5, 4.5);
  } else if (item.kind === "bomb") {
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(0, 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(-2.5, -0.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -7);
    ctx.quadraticCurveTo(5, -12, 9, -11);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(9.5, -11, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function draw() {
  if (!ctx._safeArc) {
    const origArc = ctx.arc.bind(ctx);
    ctx.arc = (x, y, r, s, e, ccw) => origArc(x, y, Math.max(0, r), s, e, ccw);
    ctx._safeArc = true;
  }

  drawMapSurface(
    ctx,
    canvas.width,
    canvas.height,
    camera.x,
    camera.y,
    selectedMapKey,
    viewZoom,
  );
  ctx.save();
  const shakeX = 0;
  const shakeY = 0;
  ctx.translate(canvas.width / 2 + shakeX, canvas.height / 2 + shakeY);
  ctx.scale(viewZoom, viewZoom);
  ctx.translate(-camera.x, -camera.y);

  const halfW = canvas.width / 2 / viewZoom + 120;
  const halfH = canvas.height / 2 / viewZoom + 120;
  const viewLeft = camera.x - halfW,
    viewRight = camera.x + halfW;
  const viewTop = camera.y - halfH,
    viewBottom = camera.y + halfH;

  // 중력 블랙홀 특이점 소용돌이 그리기 (Lv.1 ~ Lv.5 + 초월 시각 진화)
  for (const bh of blackholes) {
    const lv = bh.level || 1;
    // Lv.1 인디고 -> Lv.2~3 바이올렛 -> Lv.4~5 마젠타 핑크 -> 초월 골드&퍼플
    const mainColor = bh.isEvo
      ? "#facc15"
      : lv >= 4
        ? "#f472b6"
        : lv >= 2
          ? "#a855f7"
          : "#818cf8";
    const subColor = bh.isEvo
      ? "rgba(232, 121, 249, 0.85)"
      : lv >= 4
        ? "rgba(244, 114, 182, 0.78)"
        : lv >= 2
          ? "rgba(192, 132, 252, 0.72)"
          : "rgba(165, 180, 252, 0.65)";
    const armCount = bh.isEvo ? 6 : lv >= 4 ? 5 : lv >= 2 ? 4 : 3;

    ctx.save();
    ctx.translate(bh.x, bh.y);

    // 1. 반투명 중력장 영역
    const fieldGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, bh.pullRadius);
    fieldGrad.addColorStop(
      0,
      bh.isEvo
        ? "rgba(168, 85, 247, 0.5)"
        : lv >= 4
          ? "rgba(219, 39, 119, 0.38)"
          : "rgba(99, 102, 241, 0.32)",
    );
    fieldGrad.addColorStop(
      0.7,
      bh.isEvo ? "rgba(250, 204, 21, 0.16)" : "rgba(129, 140, 248, 0.12)",
    );
    fieldGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = fieldGrad;
    ctx.beginPath();
    ctx.arc(0, 0, bh.pullRadius, 0, Math.PI * 2);
    ctx.fill();

    /*
    // 2. Lv.2 이상일 때 외곽 중력 경계선 점선 링 표시
    if (lv >= 2 || bh.isEvo) {
      ctx.strokeStyle = subColor;
      ctx.lineWidth = bh.isEvo ? 2.5 : 1.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(0, 0, bh.pullRadius * 0.94, -bh.angle * 0.5, -bh.angle * 0.5 + Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    */

    // 3. 레벨에 따라 늘어나는 소용돌이 나선 팔 (Lv.1: 3중 -> Lv.2~3: 4중 -> Lv.4~5: 5중 -> 초월: 6중)
    ctx.save();
    ctx.rotate(bh.angle * (1 + lv * 0.12));
    ctx.strokeStyle = subColor;
    ctx.lineWidth = bh.isEvo ? 3.5 : 2 + lv * 0.25;
    for (let arm = 0; arm < armCount; arm++) {
      ctx.rotate((Math.PI * 2) / armCount);
      ctx.beginPath();
      ctx.arc(bh.pullRadius * 0.24, 0, bh.pullRadius * 0.48, 0, Math.PI * 1.18);
      ctx.stroke();
    }
    ctx.restore();

    // 4. 중심 사건의 지평선 (Lv.1 아담한 코어 8.5px -> Lv.5 16px -> 초월 24px)
    const pulse = Math.sin(bh.angle * 2) * (bh.isEvo ? 3 : 1.5);
    const coreR = (bh.isEvo ? 24 : 6.5 + lv * 1.9) + pulse;
    ctx.fillStyle = "#090d16";
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(6, coreR), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = bh.isEvo ? 3.5 : 2 + lv * 0.25;
    ctx.stroke();

    ctx.restore();
  }

  for (const g of gems) {
    if (g.x < viewLeft || g.x > viewRight || g.y < viewTop || g.y > viewBottom)
      continue;
    drawStyledGem(g.x, g.y, g.value / getStats().xpMult, g.isMega);
  }

  fieldItems.forEach(drawFieldItem);

    // (1) fieldItems.forEach(drawFieldItem); 바로 아래에 추가:
  if (specialStageActive) {
    ctx.save();
    ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 10]);
    ctx.beginPath();
    ctx.arc(specialArenaX, specialArenaY, SPECIAL_ARENA_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(specialArenaX, specialArenaY, SPECIAL_ARENA_RADIUS + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }


  // 킹왕짱 슬라임 점프 찍기 경고 장판 & 호박 마왕 직선 돌진 레일
  for (const e of enemies) {
    if (
      e.type === "kingBoss" &&
      (e.slamState === "charge" ||
        e.slamState === "rise" ||
        e.slamState === "fall")
    ) {
      const warnRadius = 125;
      let fillRatio = 0.2;
      if (e.slamState === "charge")
        fillRatio = 0.15 + 0.65 * (1 - e.slamTimer / 0.85);
      else if (e.slamState === "rise")
        fillRatio = 0.8 + 0.18 * (1 - e.slamTimer / 0.4);
      else if (e.slamState === "fall")
        fillRatio = 0.98 + 0.02 * (1 - e.slamTimer / 0.22);

      ctx.save();
      ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(e.slamTargetX, e.slamTargetY, warnRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(239, 68, 68, 0.24)";
      ctx.beginPath();
      ctx.arc(
        e.slamTargetX,
        e.slamTargetY,
        warnRadius * fillRatio,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }

    if (e.type === "pumpkinBoss" && e.dashState === "charge") {
      const fillRatio = 1 - Math.max(0, e.dashTimer) / 1.05;
      const laneHalfWidth = 34;

      ctx.save();
      ctx.translate(e.dashStartX, e.dashStartY);
      ctx.rotate(e.dashAngle);

      ctx.strokeStyle = "rgba(249, 115, 22, 0.9)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 6]);
      ctx.strokeRect(0, -laneHalfWidth, 480, laneHalfWidth * 2);
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(239, 68, 68, 0.28)";
      ctx.fillRect(0, -laneHalfWidth, 480 * fillRatio, laneHalfWidth * 2);

      ctx.restore();
    }

    if (e.type === "mushroomBoss" && e.throwState === "charge") {
      const fillRatio = 1 - Math.max(0, e.throwTimer) / 0.85;
      ctx.save();
      ctx.strokeStyle = `rgba(248, 113, 113, ${0.35 + fillRatio * 0.5})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      for (const offset of [-0.32, 0, 0.32]) {
        const ang = e.throwAngle + offset;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y - 10);
        ctx.lineTo(
          e.x + Math.cos(ang) * (420 * fillRatio),
          e.y - 10 + Math.sin(ang) * (420 * fillRatio),
        );
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  for (let i = bossShockwaves.length - 1; i >= 0; i--) {
    const sw = bossShockwaves[i];
    sw.radius += (sw.maxRadius - sw.radius) * 0.22 + 4;
    sw.alpha -= 0.045;
    if (sw.alpha <= 0) {
      bossShockwaves.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.strokeStyle = `rgba(132, 204, 22, ${sw.alpha})`;
    ctx.lineWidth = 8 * sw.alpha;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(254, 240, 138, ${sw.alpha * 0.8})`;
    ctx.lineWidth = 3 * sw.alpha;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (let i = bossProjectiles.length - 1; i >= 0; i--) {
    const bp = bossProjectiles[i];
    if (gameState === "PLAYING") {
      bp.x += bp.vx * 0.016;
      bp.y += bp.vy * 0.016;
      bp.rot += 0.22;
      bp.life -= 0.016;

      const pDist = Math.hypot(player.x - bp.x, player.y - bp.y);
      if (pDist < player.radius + bp.radius && player.dashTimer <= 0) {
        damagePlayer(bp.damage);
        bossProjectiles.splice(i, 1);
        continue;
      }
      if (bp.life <= 0) {
        bossProjectiles.splice(i, 1);
        continue;
      }
    }

    ctx.save();
    ctx.translate(bp.x, bp.y);
    ctx.rotate(bp.rot);
    ctx.scale(0.68, 0.68);
    ctx.translate(0, 8);
    drawMushroomCap(ctx, false);
    ctx.restore();
  }

  enemies.sort((a, b) => a.y - b.y);

  for (const e of enemies)
    if (
      e.x >= viewLeft &&
      e.x <= viewRight &&
      e.y >= viewTop &&
      e.y <= viewBottom
    )
      drawMonster(e);

  // 위성 전자기 빔 + 영웅 감전 + 지면 스파크 그물 그리기
  for (const ob of orbitalBeams) {
    const progress = 1 - ob.life / ob.maxLife;
    const alpha = Math.max(0, 1 - progress * 0.9);
    ctx.save();

    // 1. 지면에 퍼지는 전기장 글로우
    const groundGrad = ctx.createRadialGradient(
      ob.x,
      ob.y,
      8,
      ob.x,
      ob.y,
      ob.radius,
    );
    groundGrad.addColorStop(
      0,
      ob.isEvo
        ? `rgba(103, 232, 249, ${alpha * 0.48})`
        : `rgba(56, 189, 248, ${alpha * 0.42})`,
    );
    groundGrad.addColorStop(
      0.7,
      ob.isEvo
        ? `rgba(14, 165, 233, ${alpha * 0.18})`
        : `rgba(2, 132, 199, ${alpha * 0.14})`,
    );
    groundGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.arc(ob.x, ob.y, ob.radius, 0, Math.PI * 2);
    ctx.fill();

    // 2. 땅바닥에 갈라지는 전하 스파크 그물 자국 (첨부 이미지 스타일)
    // 2. 땅바닥에 갈라지는 고밀도 나뭇가지형 전하 스파크 자국 (첨부 이미지 스타일)
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 영웅 발밑(이미지 상부 밝은 광원) 강렬한 백색-청색 방전 중심점
    const coreGrad = ctx.createRadialGradient(
      ob.x,
      ob.y,
      2,
      ob.x,
      ob.y,
      ob.isEvo ? 58 : 42,
    );
    coreGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    coreGrad.addColorStop(
      0.35,
      ob.isEvo
        ? `rgba(103, 232, 249, ${alpha * 0.9})`
        : `rgba(56, 189, 248, ${alpha * 0.9})`,
    );
    coreGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(ob.x, ob.y, ob.isEvo ? 58 : 42, 0, Math.PI * 2);
    ctx.fill();

    // 1패스: 전체 번개 가지의 푸른 네온 방전 광채(Glow) 한 번에 그리기 (조정하신 두께 유지 + 끝으로 갈수록 가늘어짐)
    for (const seg of ob.boltSegments) {
      if (seg.pts.length < 2) continue;
      const baseW =
        seg.tier === 0 ? (ob.isEvo ? 10 : 8) : seg.tier === 1 ? 4 : 2;
      ctx.strokeStyle =
        seg.tier === 0
          ? ob.isEvo
            ? `rgba(34, 211, 238, ${alpha * 0.85})`
            : `rgba(14, 165, 233, ${alpha * 0.85})`
          : `rgba(56, 189, 248, ${alpha * (seg.tier === 1 ? 0.65 : 0.45)})`;

      for (let j = 1; j < seg.pts.length; j++) {
        const ratio = (j - 1) / (seg.pts.length - 1);
        const taper = Math.pow(1 - ratio, 1.6);
        ctx.lineWidth = Math.max(0.4, baseW * taper);
        ctx.beginPath();
        ctx.moveTo(ob.x + seg.pts[j - 1].x, ob.y + seg.pts[j - 1].y);
        ctx.lineTo(ob.x + seg.pts[j].x, ob.y + seg.pts[j].y);
        ctx.stroke();
      }
    }

    // 2패스: 중심 고압 백색 전류 코어 (조정하신 두께 유지 + 끝으로 갈수록 가늘어짐)
    for (const seg of ob.boltSegments) {
      if (seg.pts.length < 2) continue;
      const coreW =
        seg.tier === 0 ? (ob.isEvo ? 5 : 4) : seg.tier === 1 ? 2 : 0.5;
      ctx.strokeStyle =
        seg.tier === 0
          ? `rgba(255, 255, 255, ${alpha})`
          : `rgba(224, 242, 254, ${alpha * (seg.tier === 1 ? 0.92 : 0.78)})`;

      for (let j = 1; j < seg.pts.length; j++) {
        const ratio = (j - 1) / (seg.pts.length - 1);
        const taper = Math.pow(1 - ratio, 1.6);
        ctx.lineWidth = Math.max(0.25, coreW * taper);
        ctx.beginPath();
        ctx.moveTo(ob.x + seg.pts[j - 1].x, ob.y + seg.pts[j - 1].y);
        ctx.lineTo(ob.x + seg.pts[j].x, ob.y + seg.pts[j].y);
        ctx.stroke();
      }
    }

    // 3. 범위 내 적들에게 튀는 감전 번개 줄기
    for (const ht of ob.hitTargets) {
      const midX = (ob.x + ht.x) / 2 + (Math.random() - 0.5) * 28;
      const midY = (ob.y + ht.y) / 2 + (Math.random() - 0.5) * 28;
      ctx.strokeStyle = `rgba(224, 242, 254, ${alpha * 0.9})`;
      ctx.lineWidth = ob.isEvo ? 2.5 : 1.8;
      ctx.beginPath();
      ctx.moveTo(ob.x, ob.y);
      ctx.lineTo(midX, midY);
      ctx.lineTo(ht.x, ht.y);
      ctx.stroke();
    }

    // 4. 하늘(위성)에서 영웅 머리 위로 내리꽂히는 거대 전자기 빔 기둥 (초반 0.25초 동안 강렬하게 출력)
    if (progress < 0.55) {
      const beamAlpha = Math.max(0, 1 - progress / 0.55);
      const beamW = (ob.isEvo ? 36 : 22) * (1 - progress * 0.5);
      const skyTopY = camera.y - canvas.height / 2 / viewZoom - 120;

      // 외곽 전자기 광선 기둥
      ctx.fillStyle = ob.isEvo
        ? `rgba(34, 211, 238, ${beamAlpha * 0.45})`
        : `rgba(56, 189, 248, ${beamAlpha * 0.42})`;
      ctx.fillRect(ob.x - beamW, skyTopY, beamW * 2, ob.y - skyTopY);

      // 중심 고에너지 백색 레이저 코어
      ctx.fillStyle = `rgba(255, 255, 255, ${beamAlpha * 0.95})`;
      ctx.fillRect(ob.x - beamW * 0.35, skyTopY, beamW * 0.7, ob.y - skyTopY);

      // 영웅 몸을 감싸며 지면으로 흐르는 감전 전류 링
      ctx.strokeStyle = `rgba(255, 255, 255, ${beamAlpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ob.x, ob.y - 6, 26 * player.scale, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  afterimages.forEach((af) =>
    drawHunter(
      af.x,
      af.y,
      af.facing,
      0,
      0,
      af.hero,
      af.scale,
      true,
      af.squashX,
      af.squashY,
      af.tilt,
    ),
  );
  drawHunter(
    player.x,
    player.y,
    player.facing,
    player.walkCycle,
    player.attackSwing,
    player.hero,
    player.scale,
    false,
    player.squashX,
    player.squashY,
    player.tilt,
  );

  for (const sl of slashEffects) {
    const progress = 1 - sl.life / sl.maxLife,
      alpha = 1 - progress * 0.85;
    ctx.save();
    ctx.translate(player.x, player.y);
    if (sl.isEvo) {
      drawSharpCrescent(
        sl.angle,
        Math.PI * 1.15,
        sl.radius,
        34,
        sl.sweepDir,
        progress,
        sl.colorRgb,
        alpha,
      );
      drawSharpCrescent(
        sl.angle + Math.PI,
        Math.PI * 1.15,
        sl.radius * 0.92,
        28,
        -sl.sweepDir,
        progress,
        "250, 204, 21",
        alpha,
      );
    } else
      drawSharpCrescent(
        sl.angle,
        sl.arc,
        sl.radius,
        24,
        sl.sweepDir,
        progress,
        sl.colorRgb,
        alpha,
      );
    ctx.restore();
  }

  if (
    player.weapons.boomerang.level > 0 &&
    !bullets.some((b) => b.kind === "boomerang")
  ) {
    const wb = player.weapons.boomerang,
      isEvo = wb.evolved,
      stats = getStats();
    const count = isEvo ? 4 : [0, 1, 2, 2, 3, 3][wb.level] || 1;

    const maxLvRadius = (11 + MAX_ITEM_LEVEL * 1.0) * 0.5;
    const bRadius =
      (isEvo ? maxLvRadius * 1.45 : (11 + wb.level * 1.0) * 0.5) *
      stats.areaMult;
    const orbitDist = (isEvo ? 48 : 40) * player.scale;
    for (let k = 0; k < count; k++) {
      const ang = (wb.angle || 0) + (k * Math.PI * 2) / count;
      const bx = player.x + Math.cos(ang) * orbitDist,
        by = player.y + Math.sin(ang) * orbitDist - 8;
      drawBoomerangSprite(bx, by, bRadius, (wb.spin || 0) + k, isEvo);
    }
  }

  if (
    player.weapons.hammer.level > 0 &&
    !bullets.some((b) => b.kind === "thrownHammer")
  ) {
    const isEvo = player.weapons.hammer.evolved;
    const hx = player.x + Math.cos(player.aimAngle + 1.1) * 22 * player.scale;
    const hy = player.y + Math.sin(player.aimAngle + 1.1) * 22 * player.scale;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(player.aimAngle - 0.55);
    drawThorHammer(0.85 * player.scale, isEvo, false);
    ctx.restore();
  }

  if (player.weapons.drone.level > 0) {
    const w = player.weapons.drone,
      isEvo = w.evolved,
      droneCount = isEvo ? 6 : Math.min(4, 1 + Math.floor(w.level / 2));
    for (let d = 0; d < droneCount; d++) {
      const ang = w.angle + (d * Math.PI * 2) / droneCount,
        orbitDist = (isEvo ? 72 : 58) * player.scale;
      const dx = player.x + Math.cos(ang) * orbitDist,
        dy = player.y + Math.sin(ang) * orbitDist - 10;
      drawDroneSprite(dx, dy, isEvo);
    }
  }

  // ▼ 여기부터 추가 (궤도 플라즈마 구체 그리기) ▼

  if (player.weapons.orb.level > 0) {
    const w = player.weapons.orb,
      isEvo = w.evolved,
      stats = getStats();
    const orbCount = isEvo ? 6 : Math.min(5, 1 + w.level);
    const orbitRadius = (isEvo ? 115 : 85 + w.level * 7) * stats.areaMult;
    const orbRadius = (isEvo ? 8 : 4 + w.level * 0.5) * stats.areaMult;

    ctx.save();

    /*
    // 공전 궤도 링
    ctx.beginPath();
    ctx.arc(player.x, player.y - 8, orbitRadius, 0, Math.PI * 2);
    ctx.strokeStyle = isEvo ? 'rgba(251, 146, 60, 0.22)' : 'rgba(56, 189, 248, 0.15)';
    ctx.lineWidth = isEvo ? 3 : 1.5;
    ctx.stroke();
    */

    for (let i = 0; i < orbCount; i++) {
      const theta = w.angle + ((Math.PI * 2) / orbCount) * i;
      const ox = player.x + Math.cos(theta) * orbitRadius;
      const oy = player.y + Math.sin(theta) * orbitRadius - 8;

      ctx.save();
      ctx.translate(ox, oy);
      // 공전 각도에 맞춰 행성 자체도 기울어지며 자전!
      ctx.rotate(theta * 1.5);

      if (!isEvo) {
        // [기본] 고리가 달린 토성(🪐) 그래픽
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#38bdf8";

        // 1) 토성 뒷면 고리
        ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
        ctx.lineWidth = Math.max(2, orbRadius * 0.28);
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          orbRadius * 2.1,
          orbRadius * 0.65,
          -0.35,
          Math.PI,
          Math.PI * 2,
        );
        ctx.stroke();

        // 2) 토성 본체 행성
        const grad = ctx.createRadialGradient(
          -orbRadius * 0.3,
          -orbRadius * 0.3,
          1,
          0,
          0,
          orbRadius,
        );
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.5, "#38bdf8");
        grad.addColorStop(1, "#0284c7");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, orbRadius, 0, Math.PI * 2);
        ctx.fill();

        // 3) 토성 앞면 고리 (본체 위를 가로지름)
        ctx.beginPath();
        ctx.ellipse(0, 0, orbRadius * 2.1, orbRadius * 0.65, -0.35, 0, Math.PI);
        ctx.stroke();
      } else {
        // [초월 진화] 불타는 태양(☀️) 그래픽
        ctx.shadowBlur = 18;
        ctx.shadowColor = "#f97316";

        // 회전하는 태양 불꽃 돌기(코로나)
        ctx.fillStyle = "#fb923c";
        const spikes = 8;
        for (let s = 0; s < spikes; s++) {
          const sa = ((Math.PI * 2) / spikes) * s + w.angle * 2;
          ctx.beginPath();
          ctx.moveTo(
            Math.cos(sa - 0.25) * orbRadius * 0.8,
            Math.sin(sa - 0.25) * orbRadius * 0.8,
          );
          ctx.lineTo(
            Math.cos(sa) * orbRadius * 1.65,
            Math.sin(sa) * orbRadius * 1.65,
          );
          ctx.lineTo(
            Math.cos(sa + 0.25) * orbRadius * 0.8,
            Math.sin(sa + 0.25) * orbRadius * 0.8,
          );
          ctx.fill();
        }

        // 태양 본체 코어
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(0, 0, orbRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, orbRadius * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ▲ 여기까지 추가 ▲

  for (const lb of lightningBolts) {
    const alpha = lb.life / lb.maxLife,
      [p1, p2] = lb.points;
    const midX = (p1.x + p2.x) / 2 + (Math.random() - 0.5) * 24,
      midY = (p1.y + p2.y) / 2 + (Math.random() - 0.5) * 24;
    [
      [
        lb.isEvo
          ? `rgba(34, 211, 238, ${alpha * 0.45})`
          : `rgba(250, 204, 21, ${alpha * 0.45})`,
        lb.isEvo ? 12 : 9,
      ],
      [
        lb.isEvo
          ? `rgba(165, 243, 252, ${alpha})`
          : `rgba(254, 240, 138, ${alpha})`,
        lb.isEvo ? 4 : 2.5,
      ],
    ].forEach(([col, lw]) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(midX, midY);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    });
  }

  for (const b of bullets) {
    if (b.kind === "boomerang") {
      drawBoomerangSprite(b.x, b.y, b.radius, b.spin, b.isEvo);
    } else if (b.kind === "thrownHammer") {
      ctx.save();
      ctx.translate(b.x, b.y);

      // 360도 회전 타격 중일 때: 광역 충격파 링 + 회전 잔상 연출
      if (b.state === "spinning") {
        const prog = Math.min(1, b.spinTimer / b.spinDuration);
        const ringAlpha = (1 - prog * 0.65) * 0.75;

        // 광역 타격 범위 링 & 번개 스파크
        ctx.strokeStyle = b.isEvo
          ? `rgba(250, 204, 21, ${ringAlpha})`
          : `rgba(56, 189, 248, ${ringAlpha})`;
        ctx.lineWidth = b.isEvo ? 4 : 3;
        ctx.beginPath();
        ctx.arc(0, 0, b.aoeRadius * (0.65 + prog * 0.35), 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = b.isEvo
          ? `rgba(250, 204, 21, ${ringAlpha * 0.22})`
          : `rgba(56, 189, 248, ${ringAlpha * 0.18})`;
        ctx.beginPath();
        ctx.arc(0, 0, b.aoeRadius * (0.65 + prog * 0.35), 0, Math.PI * 2);
        ctx.fill();

        // 3겹 회전 모션 잔상
        for (let t = 3; t >= 1; t--) {
          ctx.save();
          ctx.rotate(b.spin - t * 0.32);
          ctx.globalAlpha = 0.28 - t * 0.06;
          drawThorHammer(b.scaleMult * (b.isEvo ? 1.25 : 1.05), b.isEvo, true);
          ctx.restore();
        }
      }

      // 실제 망치 본체 렌더링
      ctx.rotate(b.spin);
      drawThorHammer(
        (b.scaleMult || 1.0) * (b.isEvo ? 1.25 : 1.05),
        b.isEvo,
        b.state === "spinning",
      );
      ctx.restore();
    } else if (b.kind === "galaxyWave") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.fillStyle = "#f0abfc";
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, -1.15, 1.15);
      ctx.arc(-b.radius * 0.48, 0, b.radius * 0.95, 0.95, -0.95, true);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, -1.05, 1.05);
      ctx.stroke();
      ctx.restore();
    } else if (b.kind === "droneLaser") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      const len = b.isEvo ? 38 : 26;
      const thick = b.isEvo ? 7 : 4.5;
      // 1. 바깥쪽 네온 글로우(빛무리)
      ctx.strokeStyle = b.color || "#f0abfc";
      ctx.lineWidth = thick * 2.2;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(-len * 0.5, 0);
      ctx.lineTo(len * 0.5, 0);
      ctx.stroke();
      // 2. 안쪽 고출력 하얀 코어 광선
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = thick * 0.85;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(-len * 0.45, 0);
      ctx.lineTo(len * 0.45, 0);
      ctx.stroke();
      ctx.restore();
    } else if (b.kind === "missile") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(b.radius * 1.7, 0);
      ctx.lineTo(-b.radius * 1.1, -b.radius * 0.75);
      ctx.lineTo(-b.radius * 0.7, 0);
      ctx.lineTo(-b.radius * 1.1, b.radius * 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-b.radius * 0.95, 0, b.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (b.kind === "blackholeOrb") {
      ctx.save();
      ctx.fillStyle = "#090d16";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    } else {
      const bCol = b.color || "#38bdf8";
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = bCol;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = bCol;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const nowSpin = performance.now() * 0.012;
  for (const eb of enemyBullets) {
    ctx.save();
    ctx.translate(eb.x, eb.y);
    if (eb.shape === "mud") {
      ctx.rotate(nowSpin * 0.4);
      const mudPts = Array.from({ length: 7 }, (_, p) => {
        const a = (p * Math.PI * 2) / 7;
        const r = eb.radius * (p % 2 === 0 ? 1.05 : 0.82);
        return [Math.cos(a) * r, Math.sin(a) * r];
      });
      drawPoly(mudPts, "#92400e", "#451a03", 2);

    } else if (eb.shape === "snowball") {
      ctx.rotate(nowSpin * 0.6);
      const snowGrad = ctx.createRadialGradient(-3, -3, 1, 0, 0, eb.radius);
      snowGrad.addColorStop(0, "#ffffff");
      snowGrad.addColorStop(0.7, "#e0f2fe");
      snowGrad.addColorStop(1, "#bae6fd");
      ctx.fillStyle = snowGrad;
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, eb.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 눈뭉치 표면 질감 점 & 하이라이트
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-eb.radius * 0.32, -eb.radius * 0.32, eb.radius * 0.25, 0, Math.PI * 2);
      ctx.fill();

    } else if (eb.shape === "poisonBubble") {
      // 1. 물풍선처럼 가로·세로가 교차로 늘어나며 꿀렁이는 변형
      const wobble = Math.sin(nowSpin * 1.15);
      const stretchX = 1 + wobble * 0.16;
      const stretchY = 1 - wobble * 0.14;
      const moveAng = Math.atan2(eb.vy, eb.vx);

      ctx.save();
      ctx.rotate(moveAng);
      ctx.scale(stretchX, stretchY);
      ctx.rotate(-moveAng);

      // 반투명 물풍선 외피
      ctx.fillStyle = "rgba(52, 211, 153, 0.24)";
      ctx.strokeStyle = "rgba(167, 243, 208, 0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, eb.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 내부에서 출렁이는 투명 보라빛 독가스
      ctx.fillStyle = "rgba(168, 85, 247, 0.52)";
      ctx.beginPath();
      ctx.arc(
        Math.cos(nowSpin * 0.6) * 2.8,
        Math.sin(nowSpin * 0.6) * 2.8,
        eb.radius * 0.5,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      // 2. 햇빛에 빛나는 반짝임 묘사 (초승달형 주 반사광 + 하단 보조 반사광 + 별빛 반짝임)
      ctx.save();
      ctx.rotate(-0.55);
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.beginPath();
      ctx.ellipse(
        -eb.radius * 0.42,
        0,
        eb.radius * 0.16,
        eb.radius * 0.36,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();

      // 작은 보조 물방울 하이라이트 & 반짝이는 햇빛 점
      const glintAlpha = 0.65 + 0.35 * Math.sin(nowSpin * 1.6);
      ctx.fillStyle = `rgba(255, 255, 255, ${glintAlpha})`;
      ctx.beginPath();
      ctx.arc(
        -eb.radius * 0.18,
        -eb.radius * 0.56,
        eb.radius * 0.11,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      ctx.fillStyle = "rgba(209, 250, 229, 0.38)";
      ctx.beginPath();
      ctx.arc(
        eb.radius * 0.36,
        eb.radius * 0.38,
        eb.radius * 0.18,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      ctx.restore();
    } else if (eb.shape === "blueFire") {
      const t = nowSpin * 1.4;
      const sway = Math.sin(t) * 3.5;
      ctx.shadowColor = "#0284c7";
      ctx.shadowBlur = 16;

      ctx.fillStyle = "rgba(2, 132, 199, 0.78)";
      ctx.beginPath();
      ctx.arc(0, 2, eb.radius * 1.08, 0, Math.PI * 2);
      ctx.fill();
      drawPoly(
        [
          [-eb.radius * 0.95, 1],
          [sway, -eb.radius * 2.05],
          [eb.radius * 0.95, 1],
        ],
        "rgba(14, 165, 233, 0.85)",
      );

      ctx.fillStyle = "rgba(56, 189, 248, 0.92)";
      ctx.beginPath();
      ctx.arc(0, 3, eb.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
      drawPoly(
        [
          [-eb.radius * 0.6, 2],
          [-sway * 0.7, -eb.radius * 1.45],
          [eb.radius * 0.6, 2],
        ],
        "rgba(125, 211, 252, 0.95)",
      );

      ctx.fillStyle = "#f0f9ff";
      ctx.beginPath();
      ctx.arc(0, 4, eb.radius * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (eb.shape === "batSonar") {
      ctx.rotate(eb.angle || Math.atan2(eb.vy, eb.vx));

      // 날아갈수록 초음파 파동 호가 조금씩 넓어짐
      const waveRadius = 11 + (2.6 - eb.life) * 4.0;

      // 바깥쪽 노란색 초음파 파동
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(-4, 0, waveRadius, -0.75, 0.75);
      ctx.stroke();

      // 안쪽 연보라색 반사 파동
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-8, 0, waveRadius * 0.78, -0.68, 0.68);
      ctx.stroke();
    } else {
      ctx.save();
      ctx.rotate(Math.atan2(eb.vy, eb.vx));

      drawPoly(
        [
          [eb.radius * 0.6, -eb.radius * 0.7],
          [-eb.radius * 2.3, 0],
          [eb.radius * 0.6, eb.radius * 0.7],
        ],
        "rgba(244, 63, 94, 0.5)",
      );
      ctx.restore();
      ctx.rotate(nowSpin);
      const outerR = eb.radius * 1.5,
        innerR = eb.radius * 0.45;
      const starPts = Array.from({ length: 8 }, (_, p) => [
        Math.cos((p * Math.PI) / 4) * (p % 2 === 0 ? outerR : innerR),
        Math.sin((p * Math.PI) / 4) * (p % 2 === 0 ? outerR : innerR),
      ]);
      drawPoly(starPts, "#f43f5e");
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(0, 0, eb.radius * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  for (const ex of explosions) {
    const progress = 1 - ex.life / ex.maxLife;
    ctx.fillStyle = `rgba(${ex.color || "253, 224, 71"}, ${0.45 * (1 - progress)})`;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, ex.maxRadius * progress, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = p.isFirework
      ? alpha * (0.65 + 0.35 * Math.sin(performance.now() * 0.05 + p.x))
      : alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    if (p.isFirework) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  for (const ft of floatingTexts) {
    ctx.font = ft.isCrit ? "900 17px sans-serif" : "bold 14px sans-serif";
    ctx.globalAlpha = Math.max(0, ft.life / (ft.isCrit ? 0.85 : 0.55));
    ctx.strokeStyle = "rgba(15, 23, 42, 0.78)";
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // (2) draw() 함수 맨 끝(ctx.restore(); 다음 줄, 함수 닫는 } 바로 위)에 추가:
  if (specialStageActive) {
    const aliveBosses = enemies.filter((e) => e.isSpecialStageBoss && e.hp > 0);
    if (aliveBosses.length > 0) {
      const totalHp = aliveBosses.reduce((sum, b) => sum + Math.max(0, b.hp), 0);
      const totalMaxHp = aliveBosses.reduce((sum, b) => sum + b.maxHp, 0);
      const ratio = totalMaxHp > 0 ? totalHp / totalMaxHp : 0;

      const barW = Math.min(540, canvas.width - 80);
      const barH = 18;
      const bx = (canvas.width - barW) / 2;
      const by = 140;

      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - 10, by - 26, barW + 20, barH + 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `⚔️ SPECIAL STAGE (Lv.${player.level}) — 남은 보스: ${aliveBosses.length} / 6마리 ⚔️`,
        canvas.width / 2,
        by - 9,
      );

      ctx.fillStyle = "#1e293b";
      ctx.fillRect(bx, by, barW, barH);

      const hpGrad = ctx.createLinearGradient(bx, by, bx + barW, by);
      hpGrad.addColorStop(0, "#dc2626");
      hpGrad.addColorStop(1, "#f59e0b");
      ctx.fillStyle = hpGrad;
      ctx.fillRect(bx, by, barW * ratio, barH);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(
        `${Math.ceil(totalHp).toLocaleString()} / ${Math.ceil(totalMaxHp).toLocaleString()} (${Math.ceil(ratio * 100)}%)`,
        canvas.width / 2,
        by + 13,
      );
      ctx.restore();
    }
  }


}
function gameLoop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
  lastTime = timestamp;
  update(dt);
  draw();
  requestAnimationFrame(gameLoop);
}

$("startBtn").addEventListener("click", startNewGame);
$("restartBtn").addEventListener("click", openHeroSelectScreen);
ui.heroSelect.value = "neo";
initGame();
renderHeroSelectCards();
renderWeaponDeckSelector();
updateMapPreview();

$("openMapBtn").addEventListener("click", () => {
  renderMapSelectCards();
  $("mapSelectScreen").classList.remove("hidden");
});
$("mapDoneBtn").addEventListener("click", () => {
  $("mapSelectScreen").classList.add("hidden");
});

requestAnimationFrame(gameLoop);
