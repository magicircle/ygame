/**
 * 7. 2인 섯다 전용 엔진 (1차 초구 1장 베팅 -> 2차 2장 본 베팅 + 공통 지갑 연동)
 */
const seotdaState = {
  active: false,
  playerHand: [],
  aiHand: [],
  myBet: 0,
  pot: 0,
  stage: 1, // 1: 초구(1장만 공개), 2: 본승부(2장 공개 후 최종 베팅)
  roundOver: false,
  wins: { player: 0, ai: 0, draw: 0 }
};

function buildSeotdaDeck() {
  const deck20 = [];
  for (let m = 1; m <= 10; m++) {
    const monthCards = HWATU_DECK_DATA
      .filter((c) => c.month === m)
      .sort((a, b) => b.points - a.points);
    deck20.push(monthCards[0], monthCards[1]);
  }
  return shuffle(deck20);
}

function evaluateSeotdaHand(c1, c2) {
  const low = Math.min(c1.month, c2.month);
  const high = Math.max(c1.month, c2.month);
  const isKwang1 = c1.type === 'kwang';
  const isKwang2 = c2.type === 'kwang';

  if (isKwang1 && isKwang2) {
    if (low === 3 && high === 8) return { rank: 100, name: '👑 38광땡', code: '38kwang' };
    if (low === 1 && high === 8) return { rank: 95, name: '✨ 18광땡', code: '18kwang' };
    if (low === 1 && high === 3) return { rank: 94, name: '✨ 13광땡', code: '13kwang' };
  }
  if (low === high) {
    const title = low === 10 ? '장땡' : (low === 1 ? '삥땡' : `${low}땡`);
    return { rank: 70 + low, name: `🔥 ${title}`, code: 'ddaeng', ddaengMonth: low };
  }
  if (low === 1 && high === 2) return { rank: 65, name: '알리 (1·2)', code: 'ali' };
  if (low === 1 && high === 4) return { rank: 64, name: '독사 (1·4)', code: 'doksa' };
  if (low === 1 && high === 9) return { rank: 63, name: '구삥 (1·9)', code: 'gupping' };
  if (low === 1 && high === 10) return { rank: 62, name: '장삥 (1·10)', code: 'jangpping' };
  if (low === 4 && high === 10) return { rank: 61, name: '장사 (4·10)', code: 'jangsa' };
  if (low === 4 && high === 6) return { rank: 60, name: '세륙 (4·6)', code: 'seryuk' };

  const isBothYeol = (c1.type === 'yeol' && c2.type === 'yeol');
  if (low === 4 && high === 7 && isBothYeol) return { rank: 11, name: '🗡️ 암행어사 (4·7열끗)', code: 'amhaeng' };
  if (low === 3 && high === 7 && isBothYeol) return { rank: 10, name: '🪤 땡잡이 (3·7열끗)', code: 'ddaengjabi' };
  if (low === 4 && high === 9) {
    return isBothYeol
      ? { rank: 12, name: '🔄 멍텅구리 구사 (4·9열끗)', code: 'munggusa' }
      : { rank: 12, name: '🔄 구사 (4·9)', code: 'gusa' };
  }

  const kkeut = (low + high) % 10;
  if (kkeut === 9) return { rank: 19, name: '갑오 (9끗)', code: 'kkeut' };
  if (kkeut === 0) return { rank: 10, name: '망통 (0끗)', code: 'kkeut' };
  return { rank: 10 + kkeut, name: `${kkeut}끗`, code: 'kkeut' };
}

function resolveSeotdaWinner(pEval, aEval) {
  if (pEval.code === 'munggusa' && aEval.rank < 95) return 'rematch';
  if (aEval.code === 'munggusa' && pEval.rank < 95) return 'rematch';
  if (pEval.code === 'gusa' && aEval.rank < 70) return 'rematch';
  if (aEval.code === 'gusa' && pEval.rank < 70) return 'rematch';

  if (pEval.code === 'amhaeng' && (aEval.code === '13kwang' || aEval.code === '18kwang')) return 'player';
  if (aEval.code === 'amhaeng' && (pEval.code === '13kwang' || pEval.code === '18kwang')) return 'ai';

  if (pEval.code === 'ddaengjabi' && aEval.code === 'ddaeng' && aEval.ddaengMonth < 10) return 'player';
  if (aEval.code === 'ddaengjabi' && pEval.code === 'ddaeng' && pEval.ddaengMonth < 10) return 'ai';

  if (pEval.rank > aEval.rank) return 'player';
  if (pEval.rank < aEval.rank) return 'ai';
  return 'draw';
}

function startSeotdaGame() {
  if (playerCoins <= 0) {
    showToast('⚠️ 보유 코인이 0원입니다! 상단 [💰 리필] 버튼을 눌러주세요.');
    return;
  }

  seotdaState.active = true;
  seotdaState.roundOver = false;
  seotdaState.stage = 1;

  // 기본 참가비 200원 차감 (AI 무한 은행 매칭)
  const entry = spendPlayerCoins(200);
  seotdaState.myBet = entry;
  seotdaState.pot = entry * 2;

  const deck = buildSeotdaDeck();
  seotdaState.playerHand = [deck[0], deck[1]];
  seotdaState.aiHand = [deck[2], deck[3]];

  sound.playFlip();
  renderSeotda();
  showToast(`🔥 [1차 초구 베팅] 첫 번째 패(${deck[0].month}월)를 보고 베팅하세요!`);
}
function handleSeotdaAction(actionType) {
  if (seotdaState.roundOver) return;

  // 1. 다이(포기)
  if (actionType === 'die') {
    seotdaState.roundOver = true;
    seotdaState.wins.ai++;
    sound.playSlap(0.7, false);
    const pEval = evaluateSeotdaHand(seotdaState.playerHand[0], seotdaState.playerHand[1]);
    const aEval = evaluateSeotdaHand(seotdaState.aiHand[0], seotdaState.aiHand[1]);
    renderSeotda(pEval, aEval, `🏳️ 다이 선언! 내 베팅금 ${seotdaState.myBet.toLocaleString()}원을 잃었습니다.`);
    showToast('🏳️ 다이 선언! AI 승리');
    return;
  }

  // 베팅 금액 계산 (체크/콜: +100원, 하프: 판돈의 50%, 올인: 전액)
  let wantedAdd = 0;
  if (actionType === 'call') wantedAdd = seotdaState.stage === 1 ? 0 : 100;
  else if (actionType === 'half') wantedAdd = Math.max(100, Math.floor(seotdaState.pot / 2));
  else if (actionType === 'allin') wantedAdd = playerCoins;

  if (wantedAdd > 0 && playerCoins > 0) {
    const actualAdd = spendPlayerCoins(wantedAdd);
    seotdaState.myBet += actualAdd;
    seotdaState.pot += actualAdd * 2;
    sound.playSlap(0.95, true);
  } else {
    sound.playFlip();
  }

  // 1차(초구 1장) 단계였다면 -> 2차(2번째 패 공개) 단계로 진행!
  if (seotdaState.stage === 1) {
    seotdaState.stage = 2;
    renderSeotda();
    showToast(`🎴 2번째 패 도착! 총 판돈 ${seotdaState.pot.toLocaleString()}원 — 본 승부 베팅을 선택하세요!`);
    return;
  }

  // 2차 단계 완료 -> 최종 승부 오픈!
  seotdaState.roundOver = true;
  const pEval = evaluateSeotdaHand(seotdaState.playerHand[0], seotdaState.playerHand[1]);
  const aEval = evaluateSeotdaHand(seotdaState.aiHand[0], seotdaState.aiHand[1]);
  const outcome = resolveSeotdaWinner(pEval, aEval);

  const boardCenter = getElementCenter(document.getElementById('seotda-board'));
  sound.playClashSpark();
  spawnSupermanStarClash(boardCenter.x, boardCenter.y);

  let msg = '';
  if (outcome === 'rematch') {
    addPlayerCoins(seotdaState.myBet);
    seotdaState.wins.draw++;
    msg = `🔄 구사 재경기! 내 베팅금 ${seotdaState.myBet.toLocaleString()}원을 돌려받습니다.`;
    sound.playBonus();
  } else if (outcome === 'player') {
    addPlayerCoins(seotdaState.pot);
    seotdaState.wins.player++;
    msg = `🏆 승리! (+${seotdaState.pot.toLocaleString()}원 획득) [${pEval.name} vs ${aEval.name}]`;
    sound.playBonus();
  } else if (outcome === 'ai') {
    seotdaState.wins.ai++;
    msg = `😢 패배! (-${seotdaState.myBet.toLocaleString()}원 손실) [${pEval.name} vs ${aEval.name}]`;
  } else {
    addPlayerCoins(seotdaState.myBet);
    seotdaState.wins.draw++;
    msg = `🤝 무승부! 내 베팅금 ${seotdaState.myBet.toLocaleString()}원을 돌려받습니다.`;
  }

  renderSeotda(pEval, aEval, msg);
  showToast(msg);
}

function renderSeotda(pEval = null, aEval = null, customStatus = null) {
  const aiHandEl = document.getElementById('seotda-ai-hand');
  const playerHandEl = document.getElementById('seotda-player-hand');
  if (!aiHandEl || !playerHandEl) return;

  document.getElementById('seotda-record').textContent =
    `${seotdaState.wins.player}승 ${seotdaState.wins.draw}무 ${seotdaState.wins.ai}패`;

  const stageLabel = seotdaState.roundOver
    ? '승부 완료'
    : (seotdaState.stage === 1 ? '1차 초구 베팅' : '2차 본 승부 베팅');
  document.getElementById('seotda-pot').textContent =
    `총 판돈: ${seotdaState.pot.toLocaleString()}원 (내 베팅 ${seotdaState.myBet.toLocaleString()}원 · ${stageLabel})`;

  // AI 패 렌더링
  aiHandEl.innerHTML = '';
  if (!seotdaState.roundOver) {
    const visibleCount = seotdaState.stage;
    for (let i = 0; i < visibleCount; i++) {
      const back = document.createElement('div');
      back.className = 'card-back jgt-ai-back';
      aiHandEl.appendChild(back);
    }
    document.getElementById('seotda-ai-result').textContent =
      seotdaState.stage === 1 ? '초구 1장 보유 중...' : '2장 보유 (눈치 싸움 중...)';
  } else {
    seotdaState.aiHand.forEach((c) => {
      const cardEl = createCardElement(c, false);
      cardEl.classList.add('card-slam');
      aiHandEl.appendChild(cardEl);
    });
    document.getElementById('seotda-ai-result').textContent = aEval ? aEval.name : '';
  }

  // 플레이어 패 렌더링 (1차면 1장만, 2차/종료면 2장 모두 표시)
  playerHandEl.innerHTML = '';
  const myVisibleCards = seotdaState.stage === 1 && !seotdaState.roundOver
    ? [seotdaState.playerHand[0]]
    : seotdaState.playerHand;

  myVisibleCards.forEach((c) => {
    const cardEl = createCardElement(c, false);
    cardEl.classList.add('card-slam');
    playerHandEl.appendChild(cardEl);
  });

  if (seotdaState.stage === 1 && !seotdaState.roundOver) {
    const c1 = seotdaState.playerHand[0];
    document.getElementById('seotda-player-result').textContent = `초구: ${c1.month}월 (${c1.name})`;
    document.getElementById('seotda-status-text').innerHTML =
      `첫 패 <strong style="color:#ffeb3b;">${c1.month}월</strong> 확인! 2번째 패를 받기 전 1차 베팅을 선택하세요.`;
  } else {
    const curPlayerEval = pEval || evaluateSeotdaHand(seotdaState.playerHand[0], seotdaState.playerHand[1]);
    document.getElementById('seotda-player-result').textContent = curPlayerEval.name;
    if (customStatus) {
      document.getElementById('seotda-status-text').innerHTML = `<strong>${customStatus}</strong>`;
    } else {
      document.getElementById('seotda-status-text').innerHTML =
        `완성 족보: <strong style="color:#ffeb3b;">${curPlayerEval.name}</strong> — 최종 승부 베팅을 선택하세요!`;
    }
  }

  const callBtn = document.getElementById('btn-seotda-call');
  if (callBtn) {
    callBtn.textContent = seotdaState.stage === 1 ? '🤝 체크 (0원 · 2번째 패 받기)' : '🤝 콜 (+100원 승부)';
    callBtn.style.display = seotdaState.roundOver ? 'none' : 'inline-block';
  }
  document.getElementById('btn-seotda-half').style.display = seotdaState.roundOver ? 'none' : 'inline-block';
  document.getElementById('btn-seotda-allin').style.display = seotdaState.roundOver ? 'none' : 'inline-block';
  document.getElementById('btn-seotda-die').style.display = seotdaState.roundOver ? 'none' : 'inline-block';
  document.getElementById('btn-seotda-next').style.display = seotdaState.roundOver ? 'inline-block' : 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-seotda-call')?.addEventListener('click', () => handleSeotdaAction('call'));
  document.getElementById('btn-seotda-half')?.addEventListener('click', () => handleSeotdaAction('half'));
  document.getElementById('btn-seotda-allin')?.addEventListener('click', () => handleSeotdaAction('allin'));
  document.getElementById('btn-seotda-die')?.addEventListener('click', () => handleSeotdaAction('die'));
  document.getElementById('btn-seotda-next')?.addEventListener('click', startSeotdaGame);
});
