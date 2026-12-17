// ==========================================
// 🎨 날개 슬라임(wingSlime) 전용 3종 팔레트
// ==========================================
const ENEMY_PALETTES = {
  wingSlime: [
    {
      // 0: 핑크 베리
      aura: "rgba(244, 114, 182, 0.55)",
      wing: ["#fce7f3", "#f472b6", "#db2777"],
      body: ["#fbcfe8", "#ec4899", "#db2777", "#9d174d"],
      stroke: "#831843",
      spot: "rgba(251, 207, 232, 0.4)",
      orb: ["#fce7f3", "#f472b6", "#be185d"],
    },
    {
      // 1: 스카이 블루
      aura: "rgba(56, 189, 248, 0.55)",
      wing: ["#e0f2fe", "#38bdf8", "#0284c7"],
      body: ["#bae6fd", "#0ea5e9", "#0284c7", "#075985"],
      stroke: "#0c4a6e",
      spot: "rgba(186, 230, 253, 0.4)",
      orb: ["#e0f2fe", "#38bdf8", "#0369a1"],
    },
    {
      // 2: 퍼플 포도
      aura: "rgba(192, 132, 252, 0.55)",
      wing: ["#f3e8ff", "#c084fc", "#9333ea"],
      body: ["#e9d5ff", "#a855f7", "#9333ea", "#6b21a8"],
      stroke: "#581c87",
      spot: "rgba(233, 213, 255, 0.4)",
      orb: ["#f3e8ff", "#c084fc", "#7e22ce"],
    },
  ],
};

function setEnemyColor(type, newColors) {
  if (ENEMY_PALETTES[type] && !Array.isArray(ENEMY_PALETTES[type])) {
    Object.assign(ENEMY_PALETTES[type], newColors);
  }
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
    e.type !== "batBoss" &&
    e.type !== "boss"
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

  // 🎨 색감 재활용: 입체감과 그라데이션은 100% 살리고 색조(0~360)만 변경
  if (e.hue && !flash) {
    ctx.filter = `hue-rotate(${e.hue}deg)`;
  }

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
    const pal = ENEMY_PALETTES.wingSlime[e.colorIdx || 0];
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
      ctx.quadraticCurveTo(
        dir * 19,
        0.5 + flap * 0.8,
        dir * 17,
        4.5 + flap * 0.7,
      );
      ctx.quadraticCurveTo(
        dir * 13.5,
        2.2 + flap * 0.5,
        dir * 12,
        5.2 + flap * 0.4,
      );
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
        ctx.quadraticCurveTo(
          dir * 15.5,
          -1 + flap * 0.65,
          dir * 17,
          4.5 + flap * 0.7,
        );
        ctx.moveTo(jointX, jointY);
        ctx.quadraticCurveTo(
          dir * 12.5,
          0 + flap * 0.45,
          dir * 12,
          5.2 + flap * 0.4,
        );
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
    // 0. 플레이어 방향 계산 (2.5D 입체 회전 및 시선 추적용)
    const dx = typeof player !== "undefined" ? player.x - e.x : 0;
    const dy = typeof player !== "undefined" ? player.y - e.y : 1;
    const lookAngle = Math.atan2(dy, dx);
    // 좌우 회전 비율 (-1 ~ +1) 및 상하 시선 비율 (-1 ~ +1)
    const turnX = Math.cos(lookAngle);
    const turnY = Math.sin(lookAngle);

    // 1. 바닥 그림자
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 26, 25, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 묵직한 보행 애니메이션
    const walk = e.animPhase * 0.65;
    const bodyBob = Math.abs(Math.sin(walk)) * -2.5;
    const leftStep = Math.sin(walk) * 3.5;
    const rightStep = -Math.sin(walk) * 3.5;
    const armSwing = Math.sin(walk) * 3.5;

    // 기본은 회색 돌 골렘 유지, isSandGolem 일 때만 따뜻한 모래색 적용
    const isSand = e.isSandGolem;
    const cTop = flash ? "#ffffff" : isSand ? "#fef3c7" : "#e7e5e4";
    const cLight = flash ? "#ffffff" : isSand ? "#fde68a" : "#d6d3d1";
    const cMid = flash ? "#ffffff" : isSand ? "#d97706" : "#a8a29e";
    const cDark = flash ? "#ffffff" : isSand ? "#92400e" : "#78716c";
    const cDeep = flash ? "#ffffff" : isSand ? "#451a03" : "#57534e";
    const cLine = flash ? "#ffffff" : "#292524";

    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    ctx.strokeStyle = cLine;

    // 2. 다부진 양쪽 다리 & 3발가락 돌발 (몸통 회전에 맞춰 발 간격 입체 조절)
    const legSpread = 10 - Math.abs(turnX) * 2.5;
    for (const side of [-1, 1]) {
      const stepY = side === -1 ? leftStep : rightStep;
      const depthShift = side * turnX * 2;
      ctx.save();
      ctx.translate(side * legSpread + turnX * 2, 12 + stepY + depthShift);

      ctx.fillStyle = cMid;
      ctx.beginPath();
      ctx.moveTo(-6, -3);
      ctx.lineTo(6, -3);
      ctx.lineTo(7, 6);
      ctx.lineTo(-7, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = cDark;
      ctx.beginPath();
      ctx.moveTo(-7, 6);
      ctx.lineTo(7, 6);
      ctx.lineTo(9, 13);
      ctx.lineTo(-9, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        const toeShift = turnX * 2;
        ctx.beginPath();
        ctx.moveTo(-3 + toeShift, 9);
        ctx.lineTo(-3 + toeShift, 13);
        ctx.moveTo(3 + toeShift, 9);
        ctx.lineTo(3 + toeShift, 13);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.translate(0, bodyBob);

    // 3. 골반 & 흉부 몸통 (시선 방향에 따라 중심축 입체 이동)
    const torsoShiftX = turnX * 3.5;
    ctx.fillStyle = cDark;
    ctx.beginPath();
    ctx.moveTo(-13 + torsoShiftX * 0.6, 6);
    ctx.lineTo(13 + torsoShiftX * 0.6, 6);
    ctx.lineTo(11 + torsoShiftX * 0.6, 13);
    ctx.lineTo(-11 + torsoShiftX * 0.6, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = cMid;
    ctx.beginPath();
    ctx.moveTo(-18 + torsoShiftX, -14);
    ctx.lineTo(18 + torsoShiftX, -14);
    ctx.lineTo(15 + torsoShiftX * 0.8, 7);
    ctx.lineTo(-15 + torsoShiftX * 0.8, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.fillStyle = cLight;
      ctx.beginPath();
      ctx.moveTo(-14 + torsoShiftX * 1.3, -12);
      ctx.lineTo(14 + torsoShiftX * 1.3, -12);
      ctx.lineTo(11 + torsoShiftX * 1.2, 1);
      ctx.lineTo(-11 + torsoShiftX * 1.2, 1);
      ctx.closePath();
      ctx.fill();
    }

    // 4. 거대한 다면체 어깨 + 주먹 (플레이어 쪽 어깨는 커지고 반대쪽은 작아지는 2.5D 원근감!)
    // 멀리 있는 팔부터 먼저 그려서 가까운 팔이 몸통 앞으로 자연스럽게 겹치게 정렬
    const armSides = turnX >= 0 ? [-1, 1] : [1, -1];
    for (const side of armSides) {
      const isNear = side * turnX > 0; // 플레이어 방향 쪽 팔인지 여부
      const perspective = 1 + side * turnX * 0.14; // 가까운 팔은 1.14배, 먼 팔은 0.86배
      const armOffsetX = side * (19 - Math.abs(turnX) * 3.5) + torsoShiftX;
      const armDepthY = side * turnX * 2.5;
      const sy = side === -1 ? -armSwing : armSwing;

      ctx.save();
      ctx.translate(armOffsetX, -9 + sy + armDepthY);
      ctx.scale(side * perspective, perspective);

      ctx.fillStyle = cDeep;
      ctx.beginPath();
      ctx.arc(3, 10, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isNear ? cMid : cDark;
      ctx.beginPath();
      ctx.moveTo(-1, 9);
      ctx.lineTo(9, 9);
      ctx.lineTo(11, 21);
      ctx.lineTo(5, 27);
      ctx.lineTo(-3, 26);
      ctx.lineTo(-4, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        ctx.fillStyle = isNear ? cLight : cMid;
        ctx.beginPath();
        ctx.moveTo(3, 10);
        ctx.lineTo(8, 10);
        ctx.lineTo(10, 20);
        ctx.lineTo(4, 20);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-3, 21);
        ctx.lineTo(4, 21);
        ctx.moveTo(0, 21);
        ctx.lineTo(0, 26);
        ctx.stroke();
      }

      ctx.fillStyle = isNear ? cMid : cDark;
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(4, -9);
      ctx.lineTo(10, -1);
      ctx.lineTo(8, 9);
      ctx.lineTo(-3, 10);
      ctx.lineTo(-7, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        ctx.fillStyle = isNear ? cTop : cLight;
        ctx.beginPath();
        ctx.moveTo(-5, -5);
        ctx.lineTo(3, -8);
        ctx.lineTo(8, -1);
        ctx.lineTo(0, 1);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    // 5. 플레이어를 노려보며 고개를 돌리는 각진 다면체 머리
    const headX = turnX * 5.5;
    const headY = -10 + turnY * 3.0;
    const faceLookX = turnX * 3.2; // 눈, 코, 입이 얼굴 안에서 돌아가는 2.5D 시차
    const faceLookY = turnY * 2.2;

    ctx.save();
    ctx.translate(headX, headY);

    // 머리 외곽 블록
    ctx.fillStyle = cLight;
    ctx.beginPath();
    ctx.moveTo(-10, -13);
    ctx.lineTo(10, -13);
    ctx.lineTo(13, -3);
    ctx.lineTo(12, 8);
    ctx.lineTo(7, 12);
    ctx.lineTo(-7, 12);
    ctx.lineTo(-12, 8);
    ctx.lineTo(-13, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // 정수리 경사면 (고개를 숙이거나 들 때 면적이 변함)
      const crownBottom = -6 + faceLookY * 0.8;
      ctx.fillStyle = cTop;
      ctx.beginPath();
      ctx.moveTo(-9, -12);
      ctx.lineTo(9, -12);
      ctx.lineTo(11, crownBottom);
      ctx.lineTo(-11, crownBottom);
      ctx.closePath();
      ctx.fill();

      // 아래턱 그늘면
      ctx.fillStyle = cMid;
      ctx.beginPath();
      ctx.moveTo(-11, 5 + faceLookY * 0.5);
      ctx.lineTo(11, 5 + faceLookY * 0.5);
      ctx.lineTo(7, 11);
      ctx.lineTo(-7, 11);
      ctx.closePath();
      ctx.fill();

      // 깊게 패인 검은 눈구멍 (플레이어 방향으로 이동)
      ctx.fillStyle = "#18181b";
      ctx.beginPath();
      ctx.moveTo(-9.5 + faceLookX, -4 + faceLookY);
      ctx.lineTo(-2 + faceLookX, -3.5 + faceLookY);
      ctx.lineTo(-2 + faceLookX, 1.5 + faceLookY);
      ctx.lineTo(-9 + faceLookX, 1.5 + faceLookY);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(9.5 + faceLookX, -4 + faceLookY);
      ctx.lineTo(2 + faceLookX, -3.5 + faceLookY);
      ctx.lineTo(2 + faceLookX, 1.5 + faceLookY);
      ctx.lineTo(9 + faceLookX, 1.5 + faceLookY);
      ctx.closePath();
      ctx.fill();

      // 눈구멍 속 붉은 안광 (시선 추적)
      const pupilShift = turnX * 1.2;
      ctx.fillStyle = "#be123c";
      ctx.fillRect(-7.5 + faceLookX + pupilShift, -2.5 + faceLookY, 4.5, 3);
      ctx.fillRect(3 + faceLookX + pupilShift, -2.5 + faceLookY, 4.5, 3);

      // 굵은 미간 주름
      ctx.strokeStyle = cLine;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-9.5 + faceLookX, -4.5 + faceLookY);
      ctx.lineTo(-1.5 + faceLookX, -3.8 + faceLookY);
      ctx.moveTo(9.5 + faceLookX, -4.5 + faceLookY);
      ctx.lineTo(1.5 + faceLookX, -3.8 + faceLookY);
      ctx.stroke();

      // 꽉 다문 입과 송곳니 2개 (시선 방향 따라 입체 이동)
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7.5 + faceLookX, 5 + faceLookY * 0.8);
      ctx.lineTo(7.5 + faceLookX, 5 + faceLookY * 0.8);
      ctx.stroke();

      ctx.fillStyle = cTop;
      ctx.beginPath();
      ctx.moveTo(-6 + faceLookX, 5 + faceLookY * 0.8);
      ctx.lineTo(-4.8 + faceLookX, 2.3 + faceLookY * 0.8);
      ctx.lineTo(-3.5 + faceLookX, 5 + faceLookY * 0.8);
      ctx.moveTo(3.5 + faceLookX, 5 + faceLookY * 0.8);
      ctx.lineTo(4.8 + faceLookX, 2.3 + faceLookY * 0.8);
      ctx.lineTo(6 + faceLookX, 5 + faceLookY * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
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
    const t = e.animPhase;
    const hover = Math.sin(t * 0.55) * 4.5;
    const wingFlap = Math.sin(t * 0.75) * 11;
    const corePulse = 1 + Math.sin(t * 2.2) * 0.14;

    // 1. 발밑 심연 그림자
    ctx.save();
    const shadowScale = 1 - Math.sin(t * 0.55) * 0.08;
    ctx.fillStyle = "rgba(10, 5, 15, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 44, 42 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. 이중 역회전 고대 마법진 (외곽 룬 링 + 내곽 육망성)
    ctx.save();
    ctx.translate(0, 4);
    if (!flash) {
      ctx.shadowColor = "rgba(239, 68, 68, 0.65)";
      ctx.shadowBlur = 14;
    }

    // 바깥쪽 회전 링
    ctx.save();
    ctx.rotate(t * 0.14);
    ctx.strokeStyle = flash ? "#ffffff" : "rgba(250, 204, 21, 0.75)";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([12, 6, 3, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 외곽 8방위 룬 노드
    ctx.fillStyle = flash ? "#ffffff" : "#facc15";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.arc(
        Math.cos(a) * (e.radius + 17),
        Math.sin(a) * (e.radius + 17),
        2.3,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();

    // 안쪽 역회전 육망성 마법진
    ctx.save();
    ctx.rotate(-t * 0.18);
    ctx.strokeStyle = flash ? "#ffffff" : "rgba(239, 68, 68, 0.7)";
    ctx.lineWidth = 1.8;
    const rHex = e.radius + 12;
    for (const offset of [0, Math.PI / 3]) {
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const ang = offset + (k * Math.PI * 2) / 3;
        const px = Math.cos(ang) * rHex;
        const py = Math.sin(ang) * rHex;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // 부유 시작
    ctx.save();
    ctx.translate(0, hover);

    if (!flash) {
      ctx.shadowColor = "rgba(220, 38, 38, 0.55)";
      ctx.shadowBlur = 16;
    }

    // 3. 거대한 심연의 박쥐 날개 + 뼈대 프레임
    for (const dir of [-1, 1]) {
      const wingGrad = ctx.createLinearGradient(0, -35, dir * 68, 20);
      if (flash) {
        wingGrad.addColorStop(0, "#ffffff");
        wingGrad.addColorStop(1, "#f1f5f9");
      } else {
        wingGrad.addColorStop(0, "#450a0a");
        wingGrad.addColorStop(0.55, "#7f1d1d");
        wingGrad.addColorStop(1, "#1c0505");
      }

      const tipX = dir * 68;
      const tipY = -24 + wingFlap;
      const midX = dir * 42;
      const midY = -48 + wingFlap * 0.85;

      ctx.fillStyle = wingGrad;
      ctx.strokeStyle = flash ? "#ffffff" : "#ef4444";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.moveTo(dir * 12, -10);
      ctx.quadraticCurveTo(midX, midY, tipX, tipY);
      ctx.quadraticCurveTo(
        dir * 54,
        -8 + wingFlap * 0.65,
        dir * 62,
        12 + wingFlap * 0.4,
      );
      ctx.quadraticCurveTo(
        dir * 45,
        6 + wingFlap * 0.25,
        dir * 40,
        18 + wingFlap * 0.2,
      );
      ctx.quadraticCurveTo(dir * 26, 12, dir * 16, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 날개 뼈대 라인
      if (!flash) {
        ctx.strokeStyle = "rgba(248, 113, 113, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(dir * 16, -8);
        ctx.quadraticCurveTo(
          dir * 38,
          -22 + wingFlap * 0.5,
          dir * 60,
          10 + wingFlap * 0.4,
        );
        ctx.moveTo(dir * 16, -4);
        ctx.quadraticCurveTo(
          dir * 30,
          -8 + wingFlap * 0.3,
          dir * 40,
          16 + wingFlap * 0.2,
        );
        ctx.stroke();
      }
    }

    ctx.shadowBlur = 0;

    // 4. 하단 다크 망토 자락 (입체 그라데이션)
    const cloakGrad = ctx.createLinearGradient(0, 10, 0, 42);
    if (flash) {
      cloakGrad.addColorStop(0, "#ffffff");
      cloakGrad.addColorStop(1, "#e2e8f0");
    } else {
      cloakGrad.addColorStop(0, "#1e1b4b");
      cloakGrad.addColorStop(1, "#09071a");
    }
    drawPoly(
      [
        [-25, 10],
        [-30, 38],
        [-12, 29],
        [0, 42],
        [12, 29],
        [30, 38],
        [25, 10],
      ],
      cloakGrad,
      flash ? "#ffffff" : "#4338ca",
      1.5,
    );

    // 5. 중갑 흉부 갑옷 (금속성 붉은 그라데이션 + 금테)
    const armorGrad = ctx.createLinearGradient(0, -26, 0, 26);
    if (flash) {
      armorGrad.addColorStop(0, "#ffffff");
      armorGrad.addColorStop(1, "#fee2e2");
    } else {
      armorGrad.addColorStop(0, "#b91c1c");
      armorGrad.addColorStop(0.5, "#7f1d1d");
      armorGrad.addColorStop(1, "#450a0a");
    }
    drawPoly(
      [
        [-34, -14],
        [-14, -26],
        [14, -26],
        [34, -14],
        [23, 18],
        [0, 27],
        [-23, 18],
      ],
      armorGrad,
      flash ? "#ffffff" : "#f59e0b",
      2.6,
    );

    // 갑옷 내부 복근/흉갑 입체 라인
    if (!flash) {
      ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-22, -8);
      ctx.lineTo(-10, 15);
      ctx.moveTo(22, -8);
      ctx.lineTo(10, 15);
      ctx.stroke();
    }

    // 6. 날카로운 2중 어깨 견갑 (폴드론)
    for (const dir of [-1, 1]) {
      const pauldronGrad = ctx.createLinearGradient(
        dir * 16,
        -34,
        dir * 44,
        -8,
      );
      if (flash) {
        pauldronGrad.addColorStop(0, "#ffffff");
        pauldronGrad.addColorStop(1, "#e0e7ff");
      } else {
        pauldronGrad.addColorStop(0, "#4338ca");
        pauldronGrad.addColorStop(0.6, "#312e81");
        pauldronGrad.addColorStop(1, "#1e1b4b");
      }
      drawPoly(
        [
          [dir * 15, -22],
          [dir * 45, -34],
          [dir * 38, -7],
          [dir * 19, -9],
        ],
        pauldronGrad,
        flash ? "#ffffff" : "#f59e0b",
        1.8,
      );
    }

    // 7. 고동치는 심연의 마력 코어 (가슴 중앙)
    ctx.save();
    ctx.scale(corePulse, corePulse);
    if (!flash) {
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12;
    }
    drawPoly(
      [
        [0, -11],
        [10, 2],
        [0, 15],
        [-10, 2],
      ],
      flash ? "#ffffff" : "#fef08a",
      flash ? "#ffffff" : "#d97706",
      1.5,
    );
    ctx.fillStyle = flash ? "#ffffff" : "#ef4444";
    ctx.beginPath();
    ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 8. 마왕 투구 & 황금 대각(큰 뿔)
    const helmGrad = ctx.createLinearGradient(0, -42, 0, -12);
    if (flash) {
      helmGrad.addColorStop(0, "#ffffff");
      helmGrad.addColorStop(1, "#e4e4e7");
    } else {
      helmGrad.addColorStop(0, "#3f3f46");
      helmGrad.addColorStop(0.5, "#18181b");
      helmGrad.addColorStop(1, "#09090b");
    }
    drawPoly(
      [
        [-15, -20],
        [-11, -41],
        [0, -34],
        [11, -41],
        [15, -20],
        [0, -11],
      ],
      helmGrad,
      flash ? "#ffffff" : "#52525b",
      1.6,
    );

    // 그라데이션 황금 쌍뿔
    for (const dir of [-1, 1]) {
      const hornGrad = ctx.createLinearGradient(dir * 8, -36, dir * 24, -66);
      if (flash) {
        hornGrad.addColorStop(0, "#ffffff");
        hornGrad.addColorStop(1, "#fef9c3");
      } else {
        hornGrad.addColorStop(0, "#b45309");
        hornGrad.addColorStop(0.45, "#facc15");
        hornGrad.addColorStop(1, "#fef08a");
      }
      ctx.fillStyle = hornGrad;
      ctx.strokeStyle = flash ? "#ffffff" : "#78350f";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dir * 10, -34);
      ctx.quadraticCurveTo(dir * 30, -56, dir * 18, -66);
      ctx.quadraticCurveTo(dir * 18, -46, dir * 6, -37);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 날카롭게 빛나는 안광
    ctx.save();
    if (!flash) {
      ctx.shadowColor = "#fef08a";
      ctx.shadowBlur = 8;
    }
    drawPoly(
      [
        [-11, -28],
        [-3, -24],
        [-8, -21],
      ],
      "#fef08a",
    );
    drawPoly(
      [
        [11, -28],
        [3, -24],
        [8, -21],
      ],
      "#fef08a",
    );
    ctx.restore();

    // 9. 마력 오라를 품은 양손 & 황금 클로
    const handBob = Math.sin(t * 0.95) * 5;
    for (const dir of [-1, 1]) {
      const hx = dir * 39;
      const hy = 6 + handBob * dir;

      if (!flash) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.28)";
        ctx.beginPath();
        ctx.arc(hx, hy, 13 + Math.sin(t * 3 + dir) * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      const handGrad = ctx.createRadialGradient(hx - 2, hy - 2, 2, hx, hy, 10);
      if (flash) {
        handGrad.addColorStop(0, "#ffffff");
        handGrad.addColorStop(1, "#fee2e2");
      } else {
        handGrad.addColorStop(0, "#dc2626");
        handGrad.addColorStop(1, "#7f1d1d");
      }

      ctx.fillStyle = handGrad;
      ctx.strokeStyle = flash ? "#ffffff" : "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawPoly(
        [
          [dir * 34, hy + 6],
          [dir * 40, hy + 19],
          [dir * 45, hy + 5],
        ],
        flash ? "#ffffff" : "#facc15",
        flash ? "#ffffff" : "#92400e",
        1.2,
      );
    }

    ctx.restore(); // 부유 종료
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
    } else if (e.type === "snowman") {
    ctx.scale(1.3, 1.3);
    const t = e.animPhase * 0.5;
    const bodySquash = Math.sin(t) * 0.1;  // 👈 아랫몸통 가로·세로 찌그러짐 폭 (기존 0.18)
    const headSquash = Math.sin(t - 0.85) * 0.05;  // 👈 윗머리 가로·세로 찌그러짐 폭 (기존 0.18)
    
    const facing = typeof player !== "undefined" && player.x >= e.x ? 1 : -1;

    // 0. 펭귄 다리 (아랫몸통 아래에서 뒤뚱뒤뚱 교대로 걸음)
    if (!flash) {
      const leftStep = Math.sin(t * 2) * 2.5;
      const rightStep = Math.sin(t * 2 + Math.PI) * 2.5;

      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = "#9a3412";
      ctx.lineWidth = 1.4;

      // 왼쪽 펭귄 발
      ctx.beginPath();
      ctx.ellipse(-6.5, 19.5 + leftStep, 5.2, 2.8, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 오른쪽 펭귄 발
      ctx.beginPath();
      ctx.ellipse(6.5, 19.5 + rightStep, 5.2, 2.8, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 1. 아랫몸통
    ctx.save();
    ctx.translate(0, 16);
    ctx.scale(1 + bodySquash, 1 - bodySquash);
    ctx.translate(0, -16);

    const bodyGrad = ctx.createRadialGradient(-4.5, 0, 2, 0, 4, 18);
    if (flash) {
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(1, "#f1f5f9");
    } else {
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(0.7, "#e0f2fe");
      bodyGrad.addColorStop(1, "#bae6fd");
    }
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = flash ? "#ffffff" : "#0284c7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 4, 15.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 나뭇가지 팔
    if (!flash) {
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      const armWave = Math.sin(t * 1.5) * 3;
      // 왼쪽 팔
      ctx.beginPath();
      ctx.moveTo(-13.5, 1);
      ctx.lineTo(-23, -5 + armWave);
      ctx.moveTo(-19.5, -3 + armWave * 0.6);
      ctx.lineTo(-23, -9 + armWave);
      ctx.stroke();
      // 오른쪽 팔
      ctx.beginPath();
      ctx.moveTo(13.5, 1);
      ctx.lineTo(23, -5 - armWave);
      ctx.moveTo(19.5, -3 - armWave * 0.6);
      ctx.lineTo(23, -9 - armWave);
      ctx.stroke();

      // 석탄 단추 2개
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, 1, 2, 0, Math.PI * 2);
      ctx.arc(0, 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. 윗머리
    const headBaseY = -15 + bodySquash * 6;
    ctx.save();
    ctx.translate(0, headBaseY + 9);
    ctx.scale(1 + headSquash, 1 - headSquash);
    ctx.translate(0, -(headBaseY + 9));

    const headGrad = ctx.createRadialGradient(-3, headBaseY - 4, 1, 0, headBaseY, 10);
    if (flash) {
      headGrad.addColorStop(0, "#ffffff");
      headGrad.addColorStop(1, "#f1f5f9");
    } else {
      headGrad.addColorStop(0, "#ffffff");
      headGrad.addColorStop(0.75, "#e0f2fe");
      headGrad.addColorStop(1, "#bae6fd");
    }
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = flash ? "#ffffff" : "#0284c7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, headBaseY, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. 옆으로 꺾인 빨간색 털모자 & 방울 (매끄러운 단일 곡선 + 접힘 주름선)
    if (!flash) {
      const pomWave = Math.sin(t * 2) * 1.4;
      const tipX = -facing * 14.5 + pomWave;
      const tipY = headBaseY - 6.5 + Math.abs(pomWave) * 0.5;

      // 하나의 연속된 곡선으로 그린 산타 모자
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = "#991b1b";
      ctx.lineWidth = 1.4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(facing * 9.5, headBaseY - 7);
      ctx.bezierCurveTo(
        facing * 7.5,
        headBaseY - 22,
        -facing * 11.5,
        headBaseY - 22,
        tipX,
        tipY
      );
      ctx.quadraticCurveTo(
        -facing * 11,
        headBaseY - 8.5,
        -facing * 9,
        headBaseY - 7
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 모자가 꺾이면서 접힌 주름선 2개 (윗선에 닿지 않고 중간까지만 살짝 그음)
      ctx.strokeStyle = "#991b1b";
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      // 첫 번째 접힘 주름 (시보리 왼쪽 안쪽에서 모자 중앙 방향 중간까지)
      ctx.moveTo(-facing * 7.8, headBaseY - 8.2);
      ctx.quadraticCurveTo(
        -facing * 8.2,
        headBaseY - 11.5,
        -facing * 5.2,
        headBaseY - 13.5
      );
      // 두 번째 보조 주름 (살짝 바깥쪽에서 짧게)
      ctx.moveTo(-facing * 9.6, headBaseY - 8.6);
      ctx.quadraticCurveTo(
        -facing * 10.4,
        headBaseY - 11,
        -facing * 8.4,
        headBaseY - 12.6
      );
      ctx.stroke();

      // 하얀 니트 테두리 (시보리)
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-10.5, headBaseY - 8.5, 21, 4.4, 2.2);
      ctx.fill();
      ctx.stroke();

      // 꺾인 모자 끝에 달린 하얀 털방울
      ctx.beginPath();
      ctx.arc(tipX, tipY + 1.2, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 4. 얼굴 (석탄 눈 + 주황 당근 코 + 넓은 사각 목도리)
    if (!flash) {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-3.5, headBaseY - 1.5, 1.7, 0, Math.PI * 2);
      ctx.arc(3.5, headBaseY - 1.5, 1.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(0, headBaseY + 0.5);
      ctx.lineTo(facing * 7.5, headBaseY + 2);
      ctx.lineTo(0, headBaseY + 3.5);
      ctx.closePath();
      ctx.fill();

      // 목에 감긴 부분
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = "#991b1b";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-9, headBaseY + 7.2, 18, 4.6, 2.2);
      ctx.fill();
      ctx.stroke();

      // 앞쪽으로 넓게 접혀 내려온 사각형 목도리 자락
      const scarfWave = Math.sin(t * 2) * 1.2;
      const tailX = facing > 0 ? 1.5 + scarfWave : -8.5 + scarfWave;
      const tailY = headBaseY + 10.5;
      const tailW = 7;
      const tailH = 10.5;

      ctx.beginPath();
      ctx.roundRect(tailX, tailY, tailW, tailH, [1, 1, 2, 2]);
      ctx.fill();
      ctx.stroke();

      // 목도리 끝단 술(세로 주름선) 디테일
      ctx.beginPath();
      ctx.moveTo(tailX + 2.3, tailY + tailH - 2.8);
      ctx.lineTo(tailX + 2.3, tailY + tailH);
      ctx.moveTo(tailX + 4.7, tailY + tailH - 2.8);
      ctx.lineTo(tailX + 4.7, tailY + tailH);
      ctx.stroke();
    }

    ctx.restore();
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
