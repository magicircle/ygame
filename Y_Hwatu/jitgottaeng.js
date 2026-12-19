/**
 * 6. 2인 짓고땡 전용 엔진 (공통 코인 지갑 연동: 기본 200원 + 따당 베팅)
 */
const jgtState = {
  active: false,
  playerHand: [],
  aiHand: [],
  selectedIds: new Set(),
  revealed: false,
  roundOver: false,
  myBet: 0,
  pot: 0,
  wins: { player: 0, ai: 0, draw: 0 }
};

function startJitgottaengGame() {
  if (playerCoins <= 0) {
    showToast('⚠️ 보유 코인이 0원입니다! 상단 [💰 리필] 버튼을 눌러주세요.');
    return;
  }

  jgtState.active = true;
  jgtState.selectedIds.clear();
  jgtState.revealed = false;
  jgtState.roundOver = false;

  // 기본 참가비 200원 차감 (AI 무한 은행이 동일 금액 매칭)
  const entry = spendPlayerCoins(200);
  jgtState.myBet = entry;
  jgtState.pot = entry * 2;

  const deck = shuffle(HWATU_DECK_DATA);
  jgtState.playerHand = sortHand(deck.slice(0, 5));
  jgtState.aiHand = sortHand(deck.slice(5, 10));

  sound.playFlip();
  renderJitgottaeng();
  showToast(`🏠 기본 판돈 ${entry}원 베팅! 3장을 골라 합을 10, 20, 30으로 만드세요.`);
}

function raiseJitgottaengBet() {
  if (jgtState.roundOver) return;
  if (playerCoins <= 0) {
    showToast('⚠️ 추가 베팅할 코인이 부족합니다!');
    return;
  }
  const add = spendPlayerCoins(200);
  jgtState.myBet += add;
  jgtState.pot += add * 2;
  sound.playSlap(0.95, true);
  renderJitgottaeng();
  showToast(`💰 따당! +${add}원 추가 베팅 (총 판돈: ${jgtState.pot.toLocaleString()}원)`);
}

function evaluateTwoCardsJGT(c1, c2) {
  const m1 = Math.min(c1.month, c2.month);
  const m2 = Math.max(c1.month, c2.month);
  const isKwang1 = c1.type === 'kwang';
  const isKwang2 = c2.type === 'kwang';

  if (isKwang1 && isKwang2) {
    if (m1 === 3 && m2 === 8) return { rank: 100, name: '38광땡' };
    if (m1 === 1 && m2 === 8) return { rank: 95, name: '18광땡' };
    if (m1 === 1 && m2 === 3) return { rank: 94, name: '13광땡' };
  }
  if (m1 === m2) {
    return { rank: 70 + m1, name: `${m1 === 10 ? '장' : m1}땡` };
  }
  if (m1 === 1 && m2 === 2) return { rank: 65, name: '알리' };
  if (m1 === 1 && m2 === 4) return { rank: 64, name: '독사' };
  if (m1 === 1 && m2 === 9) return { rank: 63, name: '구삥' };
  if (m1 === 1 && m2 === 10) return { rank: 62, name: '장삥' };
  if (m1 === 4 && m2 === 10) return { rank: 61, name: '장사' };
  if (m1 === 4 && m2 === 6) return { rank: 60, name: '세륙' };

  const kkeut = (m1 + m2) % 10;
  if (kkeut === 9) return { rank: 19, name: '갑오 (9끗)' };
  if (kkeut === 0) return { rank: 10, name: '망통 (0끗)' };
  return { rank: 10 + kkeut, name: `${kkeut}끗` };
}

function findBestJgtCombo(hand) {
  let best = { valid: false, rank: 0, name: '노메이드 (0점)', houseIds: [], remCards: hand };
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (let k = j + 1; k < 5; k++) {
        const house = [hand[i], hand[j], hand[k]];
        const rem = hand.filter((_, idx) => idx !== i && idx !== j && idx !== k);
        const sum = house[0].month + house[1].month + house[2].month;
        const isSameThree = (house[0].month === house[1].month && house[1].month === house[2].month);

        if (sum % 10 === 0 || isSameThree) {
          const twoEval = evaluateTwoCardsJGT(rem[0], rem[1]);
          const houseLabel = isSameThree ? `${house[0].month}월 세장` : `합 ${sum}`;
          const fullName = `${houseLabel} 짓고 → ${twoEval.name}`;
          if (!best.valid || twoEval.rank > best.rank) {
            best = { valid: true, rank: twoEval.rank, name: fullName, houseIds: house.map(c => c.id), remCards: rem };
          }
        }
      }
    }
  }
  return best;
}

function evaluateManualJgt(hand, selectedIds) {
  if (selectedIds.size !== 3) return null;
  const house = hand.filter(c => selectedIds.has(c.id));
  const rem = hand.filter(c => !selectedIds.has(c.id));
  const sum = house[0].month + house[1].month + house[2].month;
  const isSameThree = (house[0].month === house[1].month && house[1].month === house[2].month);

  if (sum % 10 !== 0 && !isSameThree) {
    return { valid: false, rank: 0, name: `집 실패! (합 ${sum} ≠ 10·20·30)`, houseIds: [...selectedIds], remCards: rem };
  }
  const twoEval = evaluateTwoCardsJGT(rem[0], rem[1]);
  const houseLabel = isSameThree ? `${house[0].month}월 세장` : `합 ${sum}`;
  return { valid: true, rank: twoEval.rank, name: `${houseLabel} 짓고 → ${twoEval.name}`, houseIds: [...selectedIds], remCards: rem };
}

function toggleJgtCardSelect(cardId) {
  if (jgtState.roundOver) return;
  sound.playFlip();
  if (jgtState.selectedIds.has(cardId)) {
    jgtState.selectedIds.delete(cardId);
  } else {
    if (jgtState.selectedIds.size >= 3) {
      showToast('⚠️ 집을 지을 패는 최대 3장까지만 선택할 수 있습니다!');
      return;
    }
    jgtState.selectedIds.add(cardId);
  }
  renderJitgottaeng();
}
function autoSelectJgtHouse() {
  if (jgtState.roundOver) return;
  const best = findBestJgtCombo(jgtState.playerHand);
  jgtState.selectedIds.clear();
  if (best.valid) {
    best.houseIds.forEach(id => jgtState.selectedIds.add(id));
    sound.playBonus();
    showToast(`✨ 최적의 조합 자동 선택: ${best.name}`);
  } else {
    sound.playSlap(0.7, false);
    showToast('😢 3장으로 10·20·30을 만들 수 없는 패(노메이드)입니다!');
  }
  renderJitgottaeng();
}

function showdownJitgottaeng(isDie = false) {
  if (jgtState.roundOver) return;

  let playerRes;
  if (isDie) {
    playerRes = { valid: false, rank: 0, name: '포기 (노메이드 선언)', houseIds: [], remCards: jgtState.playerHand };
  } else {
    if (jgtState.selectedIds.size !== 3) {
      showToast('⚠️ 먼저 집을 지을 화투패 3장을 선택하거나 [자동 묶기]를 누르세요!');
      return;
    }
    playerRes = evaluateManualJgt(jgtState.playerHand, jgtState.selectedIds);
  }

  const aiRes = findBestJgtCombo(jgtState.aiHand);
  jgtState.revealed = true;
  jgtState.roundOver = true;

  sound.playClashSpark();
  const boardCenter = getElementCenter(document.getElementById('jgt-board'));
  spawnSupermanStarClash(boardCenter.x, boardCenter.y);

  let resultTitle = '';
  let resultMsg = '';

  if (playerRes.rank > aiRes.rank) {
    jgtState.wins.player++;
    addPlayerCoins(jgtState.pot);
    resultTitle = `🏆 승리! (+${jgtState.pot.toLocaleString()}원 획득)`;
    resultMsg = `나 [${playerRes.name}] vs AI [${aiRes.name}]`;
    sound.playBonus();
  } else if (playerRes.rank < aiRes.rank) {
    jgtState.wins.ai++;
    resultTitle = `😢 패배 (-${jgtState.myBet.toLocaleString()}원 손실)`;
    resultMsg = `나 [${playerRes.name}] vs AI [${aiRes.name}]`;
  } else {
    jgtState.wins.draw++;
    addPlayerCoins(jgtState.myBet);
    resultTitle = `🤝 무승부 (${jgtState.myBet.toLocaleString()}원 반환)`;
    resultMsg = `나 [${playerRes.name}] vs AI [${aiRes.name}]`;
  }

  renderJitgottaeng(playerRes, aiRes);
  showToast(`${resultTitle} ${resultMsg}`);
}

function renderJitgottaeng(playerRes = null, aiRes = null) {
  const aiHandEl = document.getElementById('jgt-ai-hand');
  const playerHandEl = document.getElementById('jgt-player-hand');
  const statusEl = document.getElementById('jgt-status-text');
  const recordEl = document.getElementById('jgt-record');
  const potEl = document.getElementById('jgt-pot');

  if (!aiHandEl || !playerHandEl) return;

  recordEl.textContent = `${jgtState.wins.player}승 ${jgtState.wins.draw}무 ${jgtState.wins.ai}패`;
  if (potEl) potEl.textContent = `현재 판돈: ${jgtState.pot.toLocaleString()}원 (내 베팅 ${jgtState.myBet.toLocaleString()}원)`;

  aiHandEl.innerHTML = '';
  if (!jgtState.revealed) {
    jgtState.aiHand.forEach(() => {
      const back = document.createElement('div');
      back.className = 'card-back jgt-ai-back';
      aiHandEl.appendChild(back);
    });
    document.getElementById('jgt-ai-result').textContent = '패 조합 고민 중...';
  } else {
    const aiHouseSet = new Set(aiRes ? aiRes.houseIds : []);
    jgtState.aiHand.forEach(c => {
      const cardEl = createCardElement(c, false);
      if (aiHouseSet.has(c.id)) cardEl.classList.add('jgt-house-card');
      else if (aiRes && aiRes.valid) cardEl.classList.add('jgt-rem-card');
      aiHandEl.appendChild(cardEl);
    });
    document.getElementById('jgt-ai-result').textContent = aiRes ? aiRes.name : '';
  }

  playerHandEl.innerHTML = '';
  jgtState.playerHand.forEach(c => {
    const cardEl = createCardElement(c, false);
    cardEl.classList.add('playable');
    if (jgtState.selectedIds.has(c.id)) {
      cardEl.classList.add('jgt-selected');
    } else if (jgtState.revealed && playerRes && playerRes.valid) {
      cardEl.classList.add('jgt-rem-card');
    }
    cardEl.addEventListener('click', () => toggleJgtCardSelect(c.id));
    playerHandEl.appendChild(cardEl);
  });

  if (!jgtState.revealed) {
    const selCards = jgtState.playerHand.filter(c => jgtState.selectedIds.has(c.id));
    const sum = selCards.reduce((acc, c) => acc + c.month, 0);
    if (selCards.length === 0) {
      statusEl.innerHTML = '집을 지을 <strong>화투패 3장</strong>을 클릭하세요! (합이 10, 20, 30 또는 같은 월 3장)';
    } else if (selCards.length < 3) {
      statusEl.innerHTML = `선택됨: <strong>${selCards.length}/3장</strong> (현재 합: ${sum}월)`;
    } else {
      const manualEval = evaluateManualJgt(jgtState.playerHand, jgtState.selectedIds);
      statusEl.innerHTML = manualEval.valid
        ? `<span style="color:#4eff91;">✅ ${manualEval.name}</span> — [승부 보기]를 누르세요!`
        : `<span style="color:#ff8a80;">❌ ${manualEval.name}</span> — 다른 패를 고르거나 [자동 묶기]를 눌러보세요.`;
    }
  } else if (playerRes) {
    statusEl.innerHTML = `내 결과: <strong style="color:#ffd54f;">${playerRes.name}</strong>`;
  }

  document.getElementById('btn-jgt-auto').style.display = jgtState.roundOver ? 'none' : 'inline-block';
  document.getElementById('btn-jgt-raise').style.display = jgtState.roundOver ? 'none' : 'inline-block';
  document.getElementById('btn-jgt-showdown').style.display = jgtState.roundOver ? 'none' : 'inline-block';
  document.getElementById('btn-jgt-die').style.display = jgtState.roundOver ? 'none' : 'inline-block';
  document.getElementById('btn-jgt-next').style.display = jgtState.roundOver ? 'inline-block' : 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-jgt-auto')?.addEventListener('click', autoSelectJgtHouse);
  document.getElementById('btn-jgt-raise')?.addEventListener('click', raiseJitgottaengBet);
  document.getElementById('btn-jgt-showdown')?.addEventListener('click', () => showdownJitgottaeng(false));
  document.getElementById('btn-jgt-die')?.addEventListener('click', () => showdownJitgottaeng(true));
  document.getElementById('btn-jgt-next')?.addEventListener('click', startJitgottaengGame);
});
