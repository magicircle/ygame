// ================= [3D 강체 당구 물리 엔진 (physics.js)] =================
const INERTIA_K = 0.4;
const RESTITUTION_BALL = 0.955; // 공-공 법선 반발 계수 (e_b)
const RESTITUTION_CUSHION = 0.84; // 쿠션-공 법선 반발 계수 (e_c)
const MU_BALL_BALL = 0.065; // 공-공 접촉면 쿨롱 마찰 계수 (Throw & Spin Transfer)
const MU_CUSHION = 0.16; // 쿠션 고무-공 접촉면 마찰 계수
const CUSHION_HEIGHT_RATIO = 0.4; // 쿠션 접촉점 높이 오프셋 (표준 쿠션 높이 1.4R -> 중심 대비 +0.4R)
const SLIDE_ACCEL = 0.255; // 라사지 미끄러짐 운동 마찰 가속도 (mu_k * g)
const ROLL_ACCEL = 0.0165; // 순수 구름 저항 가속도 (mu_r * g)
const SPIN_Z_DECAY = 0.986; // 수직 스핀(wz) 피벗 마찰 감쇠율
const SUB_STEPS = 16; // 고해상도 물리 서브스텝 (터널링 방지 및 토크 적분 정밀도 향상)

const POCKET_JAWS = (() => {
  const jaws = [];
  const jawR = 4.5;
  for (const p of POCKETS) {
    if (p.corner) {
      const sx = p.x < TABLE_W * 0.5 ? 1 : -1;
      const sy = p.y < TABLE_H * 0.5 ? 1 : -1;
      jaws.push({ x: p.x + sx * (POCKET_R + 10), y: p.y - sy * 6, r: jawR });
      jaws.push({ x: p.x - sx * 6, y: p.y + sy * (POCKET_R + 10), r: jawR });
    } else {
      const sy = p.y < TABLE_H * 0.5 ? 1 : -1;
      jaws.push({ x: p.x - (POCKET_R + 8), y: p.y - sy * 2, r: jawR });
      jaws.push({ x: p.x + (POCKET_R + 8), y: p.y - sy * 2, r: jawR });
    }
  }
  return jaws;
})();

const FIXED_DOT_LOCAL = new Array(0, 0, 1);

function qMul(a, b) {
  return [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ];
}
function qNorm(q) {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}
function qIntegrate(q, wx, wy, wz, dt) {
  const wMag = Math.hypot(wx, wy, wz);
  if (wMag < 1e-7) return q;
  const half = 0.5 * wMag * dt,
    s = Math.sin(half) / wMag;
  return qNorm(qMul([Math.cos(half), wx * s, wy * s, wz * s], q));
}
function qRotateVec(q, v) {
  const r = qMul(qMul(q, [0, v[0], v[1], v[2]]), [q[0], -q[1], -q[2], -q[3]]);
  return [r[1], r[2], r[3]];
}

function shoot(powerRatio, isAI = false) {
  if (isMoving || (gameEnded && !isReplaying) || powerRatio < 0.04) return;
  if (!isAI && !isReplaying) saveShotSnapshot(powerRatio);
  ballInHand = false;
  isPlacingCue = false;
  const cue = getActiveCueBall();
  const elevRad = (elevationDeg * Math.PI) / 180;
  const cosElev = Math.cos(elevRad),
    sinElev = Math.sin(elevRad);

  const squirtRad = -spinX * 0.024 * cosElev * (0.55 + powerRatio * 0.65);
  const launchAngle = aimAngle + squirtRad;

  const speed = powerRatio * 42.0 * Math.pow(cosElev, 0.85);
  const dirX = Math.cos(launchAngle),
    dirY = Math.sin(launchAngle);
  const perpX = -dirY,
    perpY = dirX;
  cue.vx = dirX * speed;
  cue.vy = dirY * speed;

  const spinGain = (1 / INERTIA_K) * 0.88;
  const topSpin = (-spinY * spinGain * speed) / BALL_R;
  const sideSpin = (spinX * spinGain * speed) / BALL_R;

  const masseRoll = (spinX * spinGain * powerRatio * 34.0 * sinElev) / BALL_R;
  cue.wx = perpX * topSpin - dirX * (sinElev * sideSpin + masseRoll);
  cue.wy = perpY * topSpin - dirY * (sinElev * sideSpin + masseRoll);
  cue.wz = sideSpin * cosElev;

  hitRed1 = false;
  hitRed2 = false;
  hitOpponent = false;
  cushionCount = 0;
  hitObj1 = false;
  hitObj2 = false;
  valid3Cushion = false;

  pottedThisShot = [];
  firstHitBall = null;
  isMoving = true;
  playHitSound(powerRatio, "ball");
}

function isNearPocketMouth(x, y) {
  if (gameMode !== "pocket") return false;
  for (const p of POCKETS) {
    if (Math.hypot(x - p.x, y - p.y) < POCKET_R + BALL_R * 0.95) return true;
  }
  return false;
}

function resolveCushionImpact(b, nx, ny) {
  const vn = b.vx * nx + b.vy * ny;
  if (vn >= 0) return;

  const tx = -ny,
    ty = nx;
  const hOffset = CUSHION_HEIGHT_RATIO * BALL_R;

  const impactNormalSpd = Math.abs(vn);
  const speedRatioC = Math.min(1, impactNormalSpd / 38.0);
  const dynamicEc = RESTITUTION_CUSHION + 0.025 - speedRatioC * 0.095;
  const jn = -(1 + dynamicEc) * vn;
  b.vx += jn * nx;
  b.vy += jn * ny;

  const invI = 1 / (INERTIA_K * BALL_R * BALL_R);
  b.wx += invI * (-hOffset * jn * ny);
  b.wy += invI * (hOffset * jn * nx);

  const vt = b.vx * tx + b.vy * ty;
  const vContactT = vt + BALL_R * b.wz;

  const jtIdeal = -vContactT / (1 + 1 / INERTIA_K);
  const maxFrictionJ = MU_CUSHION * jn;
  const jt = Math.max(-maxFrictionJ, Math.min(maxFrictionJ, jtIdeal));

  b.vx += jt * tx;
  b.vy += jt * ty;
  b.wz += jt * BALL_R * invI;

  const wDotT = b.wx * tx + b.wy * ty;
  const vContactZ = -BALL_R * wDotT;
  const jzIdeal = -vContactZ / (1 / INERTIA_K);
  const jz = Math.max(
    -maxFrictionJ * 0.65,
    Math.min(maxFrictionJ * 0.65, jzIdeal),
  );
  b.wx += invI * (-BALL_R * jz * tx);
  b.wy += invI * (-BALL_R * jz * ty);

  playHitSound(Math.abs(vn) / 28, "cushion");

  if (b === getActiveCueBall()) cushionCount++;
}

function resolvePocketJaws(b) {
  if (gameMode !== "pocket") return;
  for (const jaw of POCKET_JAWS) {
    const dx = b.x - jaw.x,
      dy = b.y - jaw.y;
    const dist = Math.hypot(dx, dy);
    const minDist = BALL_R + jaw.r;
    if (dist > 0 && dist < minDist) {
      const nx = dx / dist,
        ny = dy / dist;
      b.x = jaw.x + nx * minDist;
      b.y = jaw.y + ny * minDist;
      resolveCushionImpact(b, nx, ny);
    }
  }
}
function updatePhysics() {
  if (!isMoving) return;
  const dt = (isReplaying ? 0.5 : 1.0) / SUB_STEPS;
  const cue = getActiveCueBall(),
    opp = getOpponentCueBall();
  const invI = 1 / (INERTIA_K * BALL_R * BALL_R);
  let anyMoving = false;

  for (let step = 0; step < SUB_STEPS; step++) {
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (b.potted) continue;
      const spd = Math.hypot(b.vx, b.vy);
      const wMag = Math.hypot(b.wx, b.wy, b.wz);
      if (spd < 0.022 && wMag < 0.008) {
        b.vx = 0;
        b.vy = 0;
        b.wx = 0;
        b.wy = 0;
        b.wz = 0;
        continue;
      }
      anyMoving = true;

      const vcx = b.vx - BALL_R * b.wy;
      const vcy = b.vy + BALL_R * b.wx;
      const vSlip = Math.hypot(vcx, vcy);

      if (vSlip > 0.035) {
        const ux = vcx / vSlip,
          uy = vcy / vSlip;
        const maxEffDt = vSlip / ((1 + 1 / INERTIA_K) * SLIDE_ACCEL);
        const effDt = Math.min(dt, maxEffDt);

        b.vx -= SLIDE_ACCEL * ux * effDt;
        b.vy -= SLIDE_ACCEL * uy * effDt;
        b.wx -= (SLIDE_ACCEL / (INERTIA_K * BALL_R)) * uy * effDt;
        b.wy += (SLIDE_ACCEL / (INERTIA_K * BALL_R)) * ux * effDt;

        const remDt = dt - effDt;
        if (remDt > 0) {
          const curSpd = Math.hypot(b.vx, b.vy);
          if (curSpd > 0.022) {
            const newSpd = Math.max(0, curSpd - ROLL_ACCEL * remDt);
            const ratio = newSpd / curSpd;
            b.vx *= ratio;
            b.vy *= ratio;
            b.wx = -b.vy / BALL_R;
            b.wy = b.vx / BALL_R;
          }
        }
      } else {
        if (spd > 0.022) {
          const newSpd = Math.max(0, spd - ROLL_ACCEL * dt);
          const ratio = newSpd / spd;
          b.vx *= ratio;
          b.vy *= ratio;
          b.wx = -b.vy / BALL_R;
          b.wy = b.vx / BALL_R;
        } else {
          b.vx = 0;
          b.vy = 0;
          b.wx = 0;
          b.wy = 0;
        }
      }

      b.wz *= Math.pow(SPIN_Z_DECAY, dt);
      if (Math.abs(b.wz) < 0.008) b.wz = 0;

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.q = qIntegrate(b.q, b.wx, b.wy, b.wz, dt);

      if (gameMode === "pocket") {
        let dropped = false;
        for (const p of POCKETS) {
          if (Math.hypot(b.x - p.x, b.y - p.y) < POCKET_R * 1.06) {
            b.potted = true;
            b.vx = 0;
            b.vy = 0;
            b.wx = 0;
            b.wy = 0;
            b.wz = 0;
            pottedThisShot.push(b);
            playHitSound(0.8, "pocket");
            dropped = true;
            break;
          }
        }
        if (dropped) continue;
        resolvePocketJaws(b);
      }

      const minX = PLAY_X + BALL_R,
        maxX = PLAY_X + PLAY_W - BALL_R;
      const minY = PLAY_Y + BALL_R,
        maxY = PLAY_Y + PLAY_H - BALL_R;
      if ((b.x < minX || b.x > maxX) && !isNearPocketMouth(b.x, b.y)) {
        const isLeft = b.x < minX;
        b.x = isLeft ? minX : maxX;
        resolveCushionImpact(b, isLeft ? 1 : -1, 0);
      }
      if ((b.y < minY || b.y > maxY) && !isNearPocketMouth(b.x, b.y)) {
        const isTop = b.y < minY;
        b.y = isTop ? minY : maxY;
        resolveCushionImpact(b, 0, isTop ? 1 : -1);
      }
    }

    for (let i = 0; i < balls.length; i++) {
      if (balls[i].potted) continue;
      for (let j = i + 1; j < balls.length; j++) {
        if (balls[j].potted) continue;
        const b1 = balls[i],
          b2 = balls[j];
        const dx = b2.x - b1.x,
          dy = b2.y - b1.y;
        const dist = Math.hypot(dx, dy),
          minDist = BALL_R * 2;
        if (dist > 0 && dist < minDist) {
          const overlap = (minDist - dist) * 0.5;
          const nx = dx / dist,
            ny = dy / dist,
            tx = -ny,
            ty = nx;
          b1.x -= nx * overlap;
          b1.y -= ny * overlap;
          b2.x += nx * overlap;
          b2.y += ny * overlap;

          const rvx = b2.vx - b1.vx,
            rvy = b2.vy - b1.vy;
          const velAlongNormal = rvx * nx + rvy * ny;

          if (velAlongNormal < 0) {
            const impactBallSpd = Math.abs(velAlongNormal);
            const speedRatioB = Math.min(1, impactBallSpd / 36.0);
            const dynamicEb = RESTITUTION_BALL + 0.015 - speedRatioB * 0.045;
            const dynamicMuB = MU_BALL_BALL * (1.35 - speedRatioB * 0.65);

            const jn = -(1 + dynamicEb) * velAlongNormal * 0.5;
            b1.vx -= jn * nx;
            b1.vy -= jn * ny;
            b2.vx += jn * nx;
            b2.vy += jn * ny;

            const relVt = rvx * tx + rvy * ty + BALL_R * (b1.wz + b2.wz);
            const jtIdeal = -relVt / (2 * (1 + 1 / INERTIA_K));
            const maxJt = dynamicMuB * jn;
            const jt = Math.max(-maxJt, Math.min(maxJt, jtIdeal));

            b1.vx -= jt * tx;
            b1.vy -= jt * ty;
            b2.vx += jt * tx;
            b2.vy += jt * ty;
            const spinTransfer = jt * BALL_R * invI;
            b1.wz -= spinTransfer;
            b2.wz -= spinTransfer;

            const w1AlongT = b1.wx * tx + b1.wy * ty;
            const w2AlongT = b2.wx * tx + b2.wy * ty;
            const relVz = -BALL_R * (w1AlongT + w2AlongT);
            const jzIdeal = -relVz / (2 / INERTIA_K);
            const jz = Math.max(-maxJt * 0.5, Math.min(maxJt * 0.5, jzIdeal));
            b1.wx -= invI * (-BALL_R * jz * tx);
            b1.wy -= invI * (-BALL_R * jz * ty);
            b2.wx -= invI * (-BALL_R * jz * tx);
            b2.wy -= invI * (-BALL_R * jz * ty);

            if (b1 === cue || b2 === cue) {
              const targetBall = b1 === cue ? b2 : b1;
              if (!firstHitBall) firstHitBall = targetBall;
            }
            if (gameMode !== "pocket") {
              if (
                (b1 === cue && b2 === balls[2]) ||
                (b2 === cue && b1 === balls[2])
              )
                hitRed1 = true;
              if (
                (b1 === cue && b2 === balls[3]) ||
                (b2 === cue && b1 === balls[3])
              )
                hitRed2 = true;
              if ((b1 === cue && b2 === opp) || (b2 === cue && b1 === opp))
                hitOpponent = true;
              if (gameMode === "3cushion") {
                if (
                  ((b1 === cue && b2 === balls[2]) ||
                    (b2 === cue && b1 === balls[2])) &&
                  !hitObj1
                ) {
                  hitObj1 = true;
                  if (hitObj2 && cushionCount >= 3) valid3Cushion = true;
                }
                if (
                  ((b1 === cue && b2 === opp) || (b2 === cue && b1 === opp)) &&
                  !hitObj2
                ) {
                  hitObj2 = true;
                  if (hitObj1 && cushionCount >= 3) valid3Cushion = true;
                }
              }
            }
            playHitSound(Math.abs(velAlongNormal) / 26, "ball");
          }
        }
      }
    }
  }

  if (!anyMoving) {
    isMoving = false;
    if (isReplaying) finishSlowReplay();
    else evaluateShotResult();
  }
}
