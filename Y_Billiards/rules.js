// ================= [4구 / 포켓볼 판정 규칙 및 AI 로직 (rules.js)] =================
function restoreCueBallForFreeBall() {
  const cue = balls[0];
  cue.potted = false;
  cue.vx = 0;
  cue.vy = 0;
  cue.wx = 0;
  cue.wy = 0;
  cue.wz = 0;
  let px = PLAY_X + PLAY_W * 0.25,
    py = PLAY_Y + PLAY_H * 0.5;
  for (let offset = 0; offset < 250; offset += 15) {
    if (canPlaceCueAt(px, py + offset)) {
      py += offset;
      break;
    }
    if (canPlaceCueAt(px, py - offset)) {
      py -= offset;
      break;
    }
    if (canPlaceCueAt(px - offset, py)) {
      px -= offset;
      break;
    }
  }
  cue.x = px;
  cue.y = py;
}

function evaluatePocketShot() {
  const isPlayer = turn === 0;
  const actor = isPlayer ? "나" : "AI";
  const myGroup = isPlayer ? p1Group : p2Group;
  const scratched = pottedThisShot.some((b) => b.id === "cue");
  const eightPotted = pottedThisShot.some((b) => b.group === "eight");
  const objectPotted = pottedThisShot.filter(
    (b) => b.group === "solid" || b.group === "stripe",
  );
  if (eightPotted) {
    gameEnded = true;
    const clearedMine = myGroup && countRemainingGroup(myGroup) === 0;
    const validWin =
      clearedMine &&
      !scratched &&
      (!firstHitBall || firstHitBall.group === "eight");
    const playerWon = isPlayer ? validWin : !validWin;
    document.getElementById("modalTitle").textContent = playerWon
      ? "🏆 포켓볼 8볼 승리!"
      : "🎱 8볼 파울 패배!";
    document.getElementById("modalDesc").innerHTML = validWin
      ? `${actor}가 모든 목적구를 정리하고 8번 공을 깔끔하게 넣었습니다!`
      : `${actor}가 8번 공을 조기에 넣거나 스크래치 파울을 범했습니다.`;
    document.getElementById("resultModal").style.display = "flex";
    updateScoreboardUI();
    return;
  }
  let foulReason = "";
  if (scratched) {
    foulReason = "수구 스크래치 파울! 상대 프리볼";
    restoreCueBallForFreeBall();
  } else if (!firstHitBall) {
    foulReason = "목적구 미충돌 파울! 상대 프리볼";
  } else if (myGroup) {
    const needEight = countRemainingGroup(myGroup) === 0;
    if (needEight && firstHitBall.group !== "eight")
      foulReason = "8번 공 미터치 파울! 상대 프리볼";
    else if (!needEight && firstHitBall.group !== myGroup)
      foulReason = "상대 공 먼저 터치 파울! 상대 프리볼";
  } else if (firstHitBall.group === "eight") {
    foulReason = "8번 공 먼저 터치 파울! 상대 프리볼";
  }
  if (foulReason) {
    turn = 1 - turn;
    ballInHand = true;
    updateScoreboardUI();
    showBanner(`⚠️ ${actor}: ${foulReason}`, "#f87171");
    if (turn === 1) triggerPocketAIShot();
    else
      showBanner("🎯 프리볼! 당구대를 터치해 흰 공 위치를 놓으세요", "#38bdf8");
    return;
  }
  let keepTurn = false;
  if (!myGroup && objectPotted.length > 0) {
    const chosen = objectPotted[0].group;
    if (isPlayer) {
      p1Group = chosen;
      p2Group = chosen === "solid" ? "stripe" : "solid";
    } else {
      p2Group = chosen;
      p1Group = chosen === "solid" ? "stripe" : "solid";
    }
    keepTurn = true;
    showBanner(
      `🎉 ${actor}: ${getGroupText(chosen)} 배정! 계속 공격`,
      "#4ade80",
    );
  } else if (myGroup) {
    const pottedMine = objectPotted.some((b) => b.group === myGroup);
    if (pottedMine) {
      keepTurn = true;
      showBanner(`🎉 ${actor} 포켓 성공! 턴 유지`, "#4ade80");
    }
  }
  if (!keepTurn) {
    turn = 1 - turn;
    showBanner(`${actor} 포켓 실패 · 턴 교대`, "#cbd5e1");
  }
  updateScoreboardUI();
  if (turn === 1) {
    triggerPocketAIShot();
  } else {
    const cue = getActiveCueBall();
    const target = findBestPocketTarget(p1Group);
    if (target) aimAngle = Math.atan2(target.y - cue.y, target.x - cue.x);
    updateAngleUI();
  }
}

function findBestPocketTarget(grp) {
  const valid = balls.filter((b) => {
    if (b.potted || b.id === "cue") return false;
    if (!grp) return b.group !== "eight";
    if (countRemainingGroup(grp) === 0) return b.group === "eight";
    return b.group === grp;
  });
  return valid[0] || null;
}

function triggerPocketAIShot() {
  aiThinking = true;
  showBanner("🤖 AI가 포켓 각도를 계산 중입니다...", "#38bdf8");
  setTimeout(() => {
    if (gameEnded || !aiThinking) return;
    const cue = balls[0];
    if (ballInHand) {
      const candTarget = findBestPocketTarget(p2Group);
      if (candTarget) {
        let bestPocket = POCKETS[0],
          minD = Infinity;
        for (const p of POCKETS) {
          const d = Math.hypot(p.x - candTarget.x, p.y - candTarget.y);
          if (d < minD) {
            minD = d;
            bestPocket = p;
          }
        }
        const toPx = bestPocket.x - candTarget.x,
          toPy = bestPocket.y - candTarget.y;
        const len = Math.hypot(toPx, toPy) || 1;
        const idealX = candTarget.x - (toPx / len) * 140;
        const idealY = candTarget.y - (toPy / len) * 140;
        if (canPlaceCueAt(idealX, idealY)) {
          cue.x = idealX;
          cue.y = idealY;
        }
      }
      ballInHand = false;
      updateScoreboardUI();
    }
    const targets = balls.filter((b) => {
      if (b.potted || b.id === "cue") return false;
      if (!p2Group) return b.group !== "eight";
      if (countRemainingGroup(p2Group) === 0) return b.group === "eight";
      return b.group === p2Group;
    });
    let bestAngle = 0,
      bestPower = 0.56,
      bestScore = -Infinity;
    for (const tb of targets) {
      for (const p of POCKETS) {
        const toPx = p.x - tb.x,
          toPy = p.y - tb.y;
        const pDist = Math.hypot(toPx, toPy) || 1;
        const ghostX = tb.x - (toPx / pDist) * (BALL_R * 2);
        const ghostY = tb.y - (toPy / pDist) * (BALL_R * 2);
        const shotAng = Math.atan2(ghostY - cue.y, ghostX - cue.x);
        const shotDirX = Math.cos(shotAng),
          shotDirY = Math.sin(shotAng);
        const cutCos = shotDirX * (toPx / pDist) + shotDirY * (toPy / pDist);
        if (cutCos < 0.25) continue;
        let blocked = false;
        const cueToGhost = Math.hypot(ghostX - cue.x, ghostY - cue.y);
        for (const other of balls) {
          if (other.potted || other === cue || other === tb) continue;
          const ox = other.x - cue.x,
            oy = other.y - cue.y;
          const proj = ox * shotDirX + oy * shotDirY;
          const lat = Math.abs(-ox * shotDirY + oy * shotDirX);
          if (proj > 0 && proj < cueToGhost && lat < BALL_R * 2.1) {
            blocked = true;
            break;
          }
        }
        const score =
          cutCos * 120 - pDist * 0.08 - cueToGhost * 0.05 - (blocked ? 95 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestAngle = shotAng + (Math.random() - 0.5) * 0.025;
          bestPower = Math.min(
            0.76,
            Math.max(0.42, (cueToGhost + pDist) / 1150),
          );
        }
      }
    }
    if (bestScore === -Infinity && targets.length > 0) {
      bestAngle = Math.atan2(targets[0].y - cue.y, targets[0].x - cue.x);
      bestPower = 0.62;
    }
    aimAngle = bestAngle;
    spinX = 0;
    spinY = -0.15;
    setElevationDeg(0);
    updateAngleUI();
    setTimeout(() => {
      if (!aiThinking) return;
      aiThinking = false;
      shoot(bestPower, true);
    }, 450);
  }, 650);
}

function evaluateShotResult() {
  if (gameMode === "pocket") {
    evaluatePocketShot();
    return;
  }
  const isPlayerTurn = gameMode === "solo" || turn === 0;

  const actorName = isPlayerTurn ? "나" : "AI";

  if (gameMode === "3cushion") {
    if (valid3Cushion) {
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      if (isPlayerTurn) p1Score += 1;
      else p2Score += 1;
      showBanner(
        `🎉 ${actorName}: +1점 득점! (${cushionCount}쿠션${combo > 1 ? `, ${combo}연속!` : ""})`,
        "#4ade80",
      );
      advanceTurn(true);
    } else {
      combo = 0;
      showBanner(`${actorName} 득점 실패 · 턴 교대`, "#cbd5e1");
      advanceTurn(false);
    }
    return;
  }

  if (hitOpponent) {
    combo = 0;
    if (isPlayerTurn) {
      p1Score = Math.max(0, p1Score - 10);
      if (gameMode === "solo") inningsLeft--;
    } else p2Score = Math.max(0, p2Score - 10);
    showBanner(`⚠️ ${actorName}: 상대 공 파울! (-10점)`, "#f87171");
    advanceTurn(false);
  } else if (hitRed1 && hitRed2) {
    combo++;
    if (combo > maxCombo) maxCombo = combo;
    const gained = 10 + (combo - 1) * 5;
    if (isPlayerTurn) p1Score += gained;
    else p2Score += gained;
    showBanner(
      `🎉 ${actorName}: +${gained}점 득점!${combo > 1 ? ` (${combo}연속 콤보!)` : ""}`,
      "#4ade80",
    );
    advanceTurn(true);
  } else {
    combo = 0;
    if (gameMode === "solo") {
      inningsLeft--;
      showBanner(`아쉽네요! 남은 이닝: ${inningsLeft}회`, "#cbd5e1");
    } else showBanner(`${actorName} 득점 실패 · 턴 교대`, "#cbd5e1");
    advanceTurn(false);
  }
}

function advanceTurn(scored) {
  updateScoreboardUI();
  if (gameMode === "solo" && inningsLeft <= 0) {
    gameEnded = true;
    if (p1Score > bestSoloScore) {
      bestSoloScore = p1Score;
      localStorage.setItem("royalCaromBest", bestSoloScore);
    }
    document.getElementById("modalTitle").textContent =
      "🏆 10이닝 챌린지 완료!";
    document.getElementById("modalDesc").innerHTML =
      `최종 점수: <strong>${p1Score}점</strong> (최다 연속 ${maxCombo}득점)<br>역대 최고 기록: <strong>${bestSoloScore}점</strong>`;
    document.getElementById("resultModal").style.display = "flex";
    return;
  }

  const winTarget = gameMode === "3cushion" ? 10 : TARGET_AI_SCORE;
  if (
    (gameMode === "ai" || gameMode === "3cushion") &&
    (p1Score >= winTarget || p2Score >= winTarget)
  ) {
    gameEnded = true;
    document.getElementById("modalTitle").textContent =
      p1Score >= winTarget ? "🎉 승리했습니다!" : "🤖 AI 승리!";

    document.getElementById("modalDesc").innerHTML =
      `나 <strong>${p1Score}점</strong> vs AI <strong>${p2Score}점</strong>`;
    document.getElementById("resultModal").style.display = "flex";
    return;
  }
  if (gameMode === "ai" || gameMode === "3cushion") {
    if (!scored) turn = 1 - turn;
    updateScoreboardUI();
    if (turn === 1) {
      triggerAIShot();
      return;
    }
  }
  const cue = getActiveCueBall();

  const targetBall = gameMode === "3cushion" ? balls[2] : balls[3];
  aimAngle = Math.atan2(targetBall.y - cue.y, targetBall.x - cue.x);

  updateAngleUI();
}

function triggerAIShot() {
  aiThinking = true;
  showBanner("🤖 AI가 각도를 계산 중입니다...", "#38bdf8");
  setTimeout(() => {
    if (gameEnded || !aiThinking) return;
    const aiBall = balls[1],
      oppBall = balls[0],
      reds =
        gameMode === "3cushion" ? [balls[2], oppBall] : [balls[2], balls[3]];

    let bestAngle = 0,
      bestPower = 0.55,
      bestScore = -Infinity;
    for (const firstRed of reds) {
      const secondRed = firstRed === reds[0] ? reds[1] : reds[0];
      const baseAng = Math.atan2(firstRed.y - aiBall.y, firstRed.x - aiBall.x);
      for (let offset = -0.38; offset <= 0.38; offset += 0.03) {
        const testAng = baseAng + offset;
        const hitX = firstRed.x - Math.cos(testAng) * BALL_R * 2;
        const hitY = firstRed.y - Math.sin(testAng) * BALL_R * 2;
        const toSecondAng = Math.atan2(secondRed.y - hitY, secondRed.x - hitX);
        const toOppDist = Math.hypot(oppBall.x - hitX, oppBall.y - hitY);
        const total =
          Math.cos(toSecondAng - (testAng + Math.PI * 0.35)) +
          (toOppDist > 120 ? 0.5 : -1.5) +
          Math.random() * 0.25;
        if (total > bestScore) {
          bestScore = total;
          bestAngle = testAng;
          bestPower = 0.48 + Math.random() * 0.2;
        }
      }
    }
    aimAngle = bestAngle;
    spinX = (Math.random() - 0.5) * 0.4;
    spinY = -0.2;
    setElevationDeg(0);
    updateAngleUI();
    setTimeout(() => {
      if (!aiThinking) return;
      aiThinking = false;
      shoot(bestPower, true);
    }, 450);
  }, 650);
}
