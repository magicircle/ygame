    /**
     * 5. 2인 민화투 & 2인 고도리(맞고) & 2인 육백 통합 게임 엔진
     */
    let gameMode = 'jitgottaeng';   // 'minhwatu' | 'godori' | 'yukbaek' | 'jitgottaeng' | 'seotda'

    let gameSessionId = 0;
    let nextStarter = null;      // 다음 판 선공 ('player' | 'ai' | null)
    let roundStarter = 'player'; // 현재 판에 선공한 쪽 (비겼을 때 유지용)
    let lastStartReason = null;  // 'win' | 'draw' | null

    // 육백 전용 누적 점수
    let yukbaekTotal = { player: 0, ai: 0 };

    let state = {
      deck: [],
      field: [],
      fieldSlots: Array(12).fill(null),
      playerHand: [],
      aiHand: [],
      playerCap: [],
      aiCap: [],
      turn: 'player',
      busy: false,
      prevPlayerBonus: new Set(),
      prevAiBonus: new Set(),
      lastHandIds: '',
      // 고도리 전용 상태
      playerGo: 0,
      aiGo: 0,
      playerLastGoScore: 0,
      aiLastGoScore: 0,
      playerMult: 1,       // 흔들기·폭탄 배수 (2배 등)
      aiMult: 1,
      playerBombTurns: 0,  // 폭탄 후 빈 턴(더미만 뒤집기) 남은 횟수
      aiBombTurns: 0,
      shakenMonths: new Set()
    };

    const elFieldGrid = document.getElementById('field-grid');
    const elPlayerHand = document.getElementById('player-hand');
    const elAiHand = document.getElementById('ai-hand');
    const elPlayerCap = document.getElementById('player-captured');
    const elAiCap = document.getElementById('ai-captured');
    const elDeckCount = document.getElementById('deck-count');
    const elPlayerScore = document.getElementById('player-score');
    const elAiScore = document.getElementById('ai-score');
    const elPlayerYok = document.getElementById('player-yok');
    const elAiYok = document.getElementById('ai-yok');
    const elToast = document.getElementById('status-toast');
    const elTurnPlayer = document.getElementById('turn-badge-player');
    const elTurnAi = document.getElementById('turn-badge-ai');
    const elModeBtn = document.getElementById('btn-mode-toggle');

    let toastTimer = null;
    function showToast(msg) {
      elToast.textContent = msg;
      elToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => elToast.classList.remove('show'), 2200);
    }

    function getSecureRandomInt(maxExclusive) {
      if (window.crypto && window.crypto.getRandomValues) {
        const arr = new Uint32Array(1);
        const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
        let r;
        do {
          window.crypto.getRandomValues(arr);
          r = arr[0];
        } while (r >= limit);
        return r % maxExclusive;
      }
      return Math.floor(Math.random() * maxExclusive);
    }

    function shuffle(arr) {
      const copy = [...arr];
      for (let pass = 0; pass < 3; pass++) {
        for (let i = copy.length - 1; i > 0; i--) {
          const j = getSecureRandomInt(i + 1);
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
      }
      return copy;
    }

    function hasFourOfSameMonth(cards) {
      const counts = {};
      for (const c of cards) {
        counts[c.month] = (counts[c.month] || 0) + 1;
        if (counts[c.month] >= 4) return true;
      }
      return false;
    }

    function sortHand(hand) {
      return hand.sort((a, b) => a.month - b.month || a.id - b.id);
    }

    // 쌍피 판별 (11월 오동 쌍피 id 44 또는 12월 비 쌍피 id 48)
    function getPiValue(card) {
      if (card.type !== 'pi') return 0;
      if (card.isDoublePi) return 2;
      if (card.id === 44 || card.id === 48) return 2;
      return 1;
    }

    function stealOpponentPi(winnerWho, count = 1) {
      const victimCap = winnerWho === 'player' ? state.aiCap : state.playerCap;
      const winnerCap = winnerWho === 'player' ? state.playerCap : state.aiCap;
      let stolen = 0;
      for (let k = 0; k < count; k++) {
        let idx = victimCap.findIndex((c) => c.type === 'pi' && getPiValue(c) === 1);
        if (idx === -1) idx = victimCap.findIndex((c) => c.type === 'pi');
        if (idx !== -1) {
          const [card] = victimCap.splice(idx, 1);
          winnerCap.push(card);
          stolen++;
        }
      }
      return stolen;
    }

    function promptGodoriChoice(title, desc, buttons) {
      return new Promise((resolve) => {
        const modal = document.getElementById('godori-action-modal');
        document.getElementById('godori-action-title').textContent = title;
        document.getElementById('godori-action-desc').innerHTML = desc;
        const btnWrap = document.getElementById('godori-action-buttons');
        btnWrap.innerHTML = '';

        buttons.forEach((b) => {
          const btn = document.createElement('button');
          btn.className = b.className || 'btn-primary';
          btn.textContent = b.label;
          btn.addEventListener('click', () => {
            modal.classList.remove('active');
            resolve(b.value);
          });
          btnWrap.appendChild(btn);
        });
        modal.classList.add('active');
      });
    }

    function promptStarterPick(mySession) {
      return new Promise((resolve) => {
        const modal = document.getElementById('starter-modal');
        const descEl = document.getElementById('starter-desc');
        const picksEl = document.getElementById('starter-picks');
        const revealEl = document.getElementById('starter-reveal');
        const randBtn = document.getElementById('btn-starter-random');

        const monthSamples = [];
        for (let m = 1; m <= 12; m++) {
          const sameMonth = HWATU_DECK_DATA.filter((c) => c.month === m);
          monthSamples.push(sameMonth[getSecureRandomInt(sameMonth.length)]);
        }
        const pool = shuffle(monthSamples);
        const pickChoices = pool.slice(0, 4);
        const aiPick = pool[4];

        let picked = false;
        descEl.textContent = '화투패 1장을 고르세요. AI보다 높은 월이 나온 쪽이 선공합니다!';
        picksEl.style.display = 'flex';
        revealEl.style.display = 'none';
        revealEl.innerHTML = '';
        randBtn.style.display = 'inline-block';
        picksEl.innerHTML = '';

        const finishPick = async (playerCard) => {
          if (picked || mySession !== gameSessionId) return;
          picked = true;
          sound.playFlip();

          picksEl.style.display = 'none';
          randBtn.style.display = 'none';
          revealEl.style.display = 'flex';
          revealEl.innerHTML = '';

          const pWrap = document.createElement('div');
          pWrap.className = 'starter-side';
          pWrap.innerHTML = `<span>👤 나 (${playerCard.month}월)</span>`;
          const pCardEl = createCardElement(playerCard, false);
          pCardEl.classList.add('card-slam');
          pWrap.appendChild(pCardEl);

          const vsEl = document.createElement('div');
          vsEl.style.fontWeight = '900';
          vsEl.style.fontSize = '18px';
          vsEl.style.color = '#ffe082';
          vsEl.textContent = 'VS';

          const aWrap = document.createElement('div');
          aWrap.className = 'starter-side';
          aWrap.innerHTML = `<span>🤖 AI (${aiPick.month}월)</span>`;
          const aCardEl = createCardElement(aiPick, false);
          aCardEl.classList.add('card-slam');
          aWrap.appendChild(aCardEl);

          revealEl.appendChild(pWrap);
          revealEl.appendChild(vsEl);
          revealEl.appendChild(aWrap);

          const starter = playerCard.month > aiPick.month ? 'player' : 'ai';
          descEl.innerHTML = starter === 'player'
            ? `<strong style="color:#4eff91;">👤 나 선공!</strong> (${playerCard.month}월 &gt; ${aiPick.month}월)`
            : `<strong style="color:#ffeb3b;">🤖 AI 선공!</strong> (${aiPick.month}월 &gt; ${playerCard.month}월)`;

          await wait(1350);
          if (mySession !== gameSessionId) return;
          modal.classList.remove('active');
          resolve(starter);
        };

        pickChoices.forEach((card, idx) => {
          const backEl = document.createElement('div');
          backEl.className = 'starter-back-card';
          backEl.textContent = `${idx + 1}`;
          backEl.addEventListener('click', () => finishPick(card));
          picksEl.appendChild(backEl);
        });

        randBtn.onclick = () => finishPick(pickChoices[getSecureRandomInt(pickChoices.length)]);
        modal.classList.add('active');
      });
    }

    async function initGame() {
      gameSessionId++;
      const mySession = gameSessionId;

      let shuffled, field, pHand, aHand, deck;
      for (let attempt = 0; attempt < 25; attempt++) {
        shuffled = shuffle(HWATU_DECK_DATA);
        field = shuffled.slice(0, 8);
        pHand = shuffled.slice(8, 18);
        aHand = shuffled.slice(18, 28);
        deck = shuffled.slice(28);
        if (!hasFourOfSameMonth(field) && !hasFourOfSameMonth(pHand) && !hasFourOfSameMonth(aHand)) {
          break;
        }
      }

      state.field = field;
      state.fieldSlots = Array(12).fill(null);
      const initMonths = [...new Set(field.map((c) => c.month))];
      initMonths.forEach((m, i) => { state.fieldSlots[i] = m; });
      state.lastHandIds = '';

      state.playerHand = sortHand(pHand);
      state.aiHand = sortHand(aHand);
      state.deck = deck;
      state.playerCap = [];
      state.aiCap = [];
      state.prevPlayerBonus.clear();
      state.prevAiBonus.clear();
      state.playerGo = 0;
      state.aiGo = 0;
      state.playerLastGoScore = 0;
      state.aiLastGoScore = 0;
      state.playerMult = 1;
      state.aiMult = 1;
      state.playerBombTurns = 0;
      state.aiBombTurns = 0;
      state.shakenMonths.clear();
      state.busy = true;

      document.getElementById('result-modal').classList.remove('active');
      document.getElementById('choice-modal').classList.remove('active');
      document.getElementById('starter-modal').classList.remove('active');
      document.getElementById('godori-action-modal').classList.remove('active');
      renderAll();

      if (nextStarter === 'player' || nextStarter === 'ai') {
        state.turn = nextStarter;
        roundStarter = state.turn;
        if (lastStartReason === 'draw') {
          showToast(state.turn === 'player'
            ? '🤝 지난 판 무승부! 기존 선공 [나] 계속 선공!'
            : '🤝 지난 판 무승부! 기존 선공 [AI] 계속 선공!');
        } else {
          showToast(state.turn === 'player'
            ? '🏆 지난 판 승자 [나] 선공! 패를 내세요.'
            : '🏆 지난 판 승자 [AI] 선공으로 시작합니다!');
        }
      } else {
        state.turn = await promptStarterPick(mySession);
        if (mySession !== gameSessionId) return;
        roundStarter = state.turn;
        showToast(state.turn === 'player'
          ? '👤 내가 선공입니다! 패를 내세요.'
          : '🤖 AI가 선공합니다!');
      }

      state.busy = false;
      renderAll();

      if (state.turn === 'ai') {
        state.busy = true;
        renderAll();
        await wait(650);
        if (mySession !== gameSessionId) return;
        runAiTurn();
      }
    }

    // 1. 민화투 점수 계산
    function evaluateMinhwatu(cards) {
      let basePoints = 0;
      const monthCounts = {};
      const dans = { hong: 0, cheong: 0, cho: 0 };

      cards.forEach((c) => {
        basePoints += c.points;
        monthCounts[c.month] = (monthCounts[c.month] || 0) + 1;
        if (c.dan && dans[c.dan] !== undefined) {
          dans[c.dan]++;
        }
      });

      const bonuses = [];
      let bonusPoints = 0;

      if (dans.hong === 3) { bonuses.push({ key: 'hong', name: '홍단', pts: 30 }); bonusPoints += 30; }
      if (dans.cheong === 3) { bonuses.push({ key: 'cheong', name: '청단', pts: 30 }); bonusPoints += 30; }
      if (dans.cho === 3) { bonuses.push({ key: 'cho', name: '초단', pts: 30 }); bonusPoints += 30; }

      if (monthCounts[5] === 4) { bonuses.push({ key: 'yak5', name: '초약(5월)', pts: 20 }); bonusPoints += 20; }
      if (monthCounts[10] === 4) { bonuses.push({ key: 'yak10', name: '풍약(10월)', pts: 20 }); bonusPoints += 20; }
      if (monthCounts[11] === 4) { bonuses.push({ key: 'yak11', name: '똥약(11월)', pts: 40 }); bonusPoints += 40; }
      if (monthCounts[12] === 4) { bonuses.push({ key: 'yak12', name: '비약(12월)', pts: 20 }); bonusPoints += 20; }

      return { basePoints, bonuses, bonusPoints, total: basePoints + bonusPoints };
    }

    // 2. 2인 고도리(맞고) 점수 계산
    function evaluateGodori(cards, goCount = 0) {
      const kwangs = cards.filter((c) => c.type === 'kwang');
      const yeols = cards.filter((c) => c.type === 'yeol');
      const ttis = cards.filter((c) => c.type === 'tti');
      const pis = cards.filter((c) => c.type === 'pi');

      const bonuses = [];
      let basePoints = 0;

      // 광 계산 (비광 = 12월 광)
      let kwangPts = 0;
      const hasBiKwang = kwangs.some((c) => c.month === 12);
      if (kwangs.length === 5) {
        kwangPts = 15;
        bonuses.push({ key: '5kwang', name: '오광', pts: 15 });
      } else if (kwangs.length === 4) {
        kwangPts = 4;
        bonuses.push({ key: '4kwang', name: '사광', pts: 4 });
      } else if (kwangs.length === 3) {
        kwangPts = hasBiKwang ? 2 : 3;
        bonuses.push({ key: '3kwang', name: hasBiKwang ? '비삼광' : '삼광', pts: kwangPts });
      }
      basePoints += kwangPts;

      // 열끗 계산 (고도리: 2월·4월·8월 열끗)
      let yeolPts = 0;
      const godoriCount = yeols.filter((c) => c.month === 2 || c.month === 4 || c.month === 8).length;
      if (godoriCount === 3) {
        yeolPts += 5;
        bonuses.push({ key: 'godori', name: '고도리', pts: 5 });
      }
      if (yeols.length >= 5) {
        const extra = yeols.length - 4;
        yeolPts += extra;
        bonuses.push({ key: 'yeol5', name: `열끗(${yeols.length}장)`, pts: extra });
      }
      basePoints += yeolPts;

      // 띠 계산 (홍단·청단·초단 + 5장 이상)
      let ttiPts = 0;
      const dans = { hong: 0, cheong: 0, cho: 0 };
      ttis.forEach((c) => {
        if (c.dan && dans[c.dan] !== undefined) dans[c.dan]++;
      });
      if (dans.hong === 3) { ttiPts += 3; bonuses.push({ key: 'hong', name: '홍단', pts: 3 }); }
      if (dans.cheong === 3) { ttiPts += 3; bonuses.push({ key: 'cheong', name: '청단', pts: 3 }); }
      if (dans.cho === 3) { ttiPts += 3; bonuses.push({ key: 'cho', name: '초단', pts: 3 }); }
      if (ttis.length >= 5) {
        const extra = ttis.length - 4;
        ttiPts += extra;
        bonuses.push({ key: 'tti5', name: `띠(${ttis.length}장)`, pts: extra });
      }
      basePoints += ttiPts;

      // 피 계산 (쌍피 2장 처리, 10장부터 1점)
      let piCount = 0;
      pis.forEach((c) => { piCount += getPiValue(c); });
      let piPts = 0;
      if (piCount >= 10) {
        piPts = piCount - 9;
        bonuses.push({ key: 'pi10', name: `피(${piCount}장)`, pts: piPts });
      }
      basePoints += piPts;

      // 고(Go) 보너스
      let bonusPoints = 0;
      if (goCount >= 1) {
        bonusPoints += goCount;
        bonuses.push({ key: `go${goCount}`, name: `${goCount}고`, pts: goCount });
      }

      return {
        basePoints,
        bonuses,
        bonusPoints,
        total: basePoints + bonusPoints,
        kwangCount: kwangs.length,
        piCount,
        piPts,
        kwangPts
      };
    }

    // 3. 2인 육백(600) 점수 계산
    const MONTH_YAK_NAMES = {
      1: '송약(1월)', 2: '매약(2월)', 3: '벚약(3월)', 4: '흑싸리약(4월)',
      5: '초약(5월)', 6: '목단약(6월)', 7: '홍싸리약(7월)', 8: '공산약(8월)',
      9: '국진약(9월)', 10: '풍약(10월)', 11: '똥약(11월)', 12: '비약(12월)'
    };

    function evaluateYukbaek(cards) {
      const kwangs = cards.filter((c) => c.type === 'kwang');
      const yeols = cards.filter((c) => c.type === 'yeol');
      const ttis = cards.filter((c) => c.type === 'tti');
      const pis = cards.filter((c) => c.type === 'pi');

      let basePoints = 0;
      // 광 장당 20점, 열끗 장당 10점, 띠 장당 10점
      basePoints += kwangs.length * 20;
      basePoints += yeols.length * 10;
      basePoints += ttis.length * 10;

      // 피 10장부터 10점, 이후 1장당 +10점 (쌍피 2장 계산)
      let piCount = 0;
      pis.forEach((c) => { piCount += getPiValue(c); });
      if (piCount >= 10) {
        basePoints += (piCount - 9) * 10;
      }

      const bonuses = [];
      let bonusPoints = 0;

      // 단 족보 (+100점)
      const dans = { hong: 0, cheong: 0, cho: 0 };
      ttis.forEach((c) => {
        if (c.dan && dans[c.dan] !== undefined) dans[c.dan]++;
      });
      if (dans.hong === 3) { bonuses.push({ key: 'hong', name: '홍단', pts: 100 }); bonusPoints += 100; }
      if (dans.cheong === 3) { bonuses.push({ key: 'cheong', name: '청단', pts: 100 }); bonusPoints += 100; }
      if (dans.cho === 3) { bonuses.push({ key: 'cho', name: '초단', pts: 100 }); bonusPoints += 100; }

      // 고도리 (+100점)
      const godoriCount = yeols.filter((c) => c.month === 2 || c.month === 4 || c.month === 8).length;
      if (godoriCount === 3) {
        bonuses.push({ key: 'godori', name: '고도리', pts: 100 });
        bonusPoints += 100;
      }

      // 사광(+100점) / 오광(+200점)
      if (kwangs.length === 5) {
        bonuses.push({ key: '5kwang', name: '오광', pts: 200 });
        bonusPoints += 200;
      } else if (kwangs.length === 4) {
        bonuses.push({ key: '4kwang', name: '사광', pts: 100 });
        bonusPoints += 100;
      }

      // 12달 같은 월 4장 약 (1~10월 +50점, 11·12월 +100점)
      const monthCounts = {};
      cards.forEach((c) => { monthCounts[c.month] = (monthCounts[c.month] || 0) + 1; });
      for (let m = 1; m <= 12; m++) {
        if (monthCounts[m] === 4) {
          const pts = (m === 11 || m === 12) ? 100 : 50;
          bonuses.push({ key: `yak${m}`, name: MONTH_YAK_NAMES[m], pts });
          bonusPoints += pts;
        }
      }

      return { basePoints, bonuses, bonusPoints, total: basePoints + bonusPoints };
    }

    function evaluateCards(cards, who = 'player') {
      if (gameMode === 'minhwatu') {
        return evaluateMinhwatu(cards);
      }
      if (gameMode === 'yukbaek') {
        return evaluateYukbaek(cards);
      }
      const goCount = who === 'player' ? state.playerGo : state.aiGo;
      return evaluateGodori(cards, goCount);
    }

    function checkNewBonus(who) {
      const evalRes = evaluateCards(who === 'player' ? state.playerCap : state.aiCap, who);
      const prevSet = who === 'player' ? state.prevPlayerBonus : state.prevAiBonus;
      evalRes.bonuses.forEach((b) => {
        if (!prevSet.has(b.key)) {
          prevSet.add(b.key);
          sound.playBonus();
          showToast(`🎉 ${who === 'player' ? '나' : 'AI'} [${b.name}] 달성! (+${b.pts}점)`);
        }
      });
    }

    function syncFieldSlots() {
      const activeMonths = new Set(state.field.map((c) => c.month));
      for (let i = 0; i < state.fieldSlots.length; i++) {
        const m = state.fieldSlots[i];
        if (m !== null && !activeMonths.has(m)) {
          state.fieldSlots[i] = null;
        }
      }
      for (const m of activeMonths) {
        if (!state.fieldSlots.includes(m)) {
          const emptyIdx = state.fieldSlots.indexOf(null);
          if (emptyIdx !== -1) state.fieldSlots[emptyIdx] = m;
          else state.fieldSlots.push(m);
        }
      }
    }

    function renderAll() {
      elDeckCount.textContent = `${state.deck.length}장`;
      document.getElementById('deck-visual').style.visibility = state.deck.length > 0 ? 'visible' : 'hidden';

      syncFieldSlots();
      elFieldGrid.querySelectorAll('.field-slot').forEach((el) => el.remove());

      const groupedField = new Map();
      state.field.forEach((c) => {
        if (!groupedField.has(c.month)) groupedField.set(c.month, []);
        groupedField.get(c.month).push(c);
      });

      let lastOccupiedIdx = -1;
      state.fieldSlots.forEach((m, idx) => {
        if (m !== null) lastOccupiedIdx = idx;
      });

      for (let i = 0; i <= lastOccupiedIdx; i++) {
        const m = state.fieldSlots[i];
        const slot = document.createElement('div');
        if (m === null || !groupedField.has(m)) {
          slot.className = 'field-slot empty';
        } else {
          slot.className = 'field-slot';
          groupedField.get(m).forEach((c) => {
            const cardEl = createCardElement(c, false);
            if (c._justSlammed) {
              cardEl.classList.add('card-slam');
              delete c._justSlammed;
            }
            slot.appendChild(cardEl);
          });
        }
        elFieldGrid.appendChild(slot);
      }

      elAiHand.innerHTML = '';
      state.aiHand.forEach(() => {
        const back = document.createElement('div');
        back.className = 'card-back';
        elAiHand.appendChild(back);
      });

      const currentHandIds = state.playerHand.map((c) => c.id).join(',');
      if (currentHandIds !== state.lastHandIds) {
        state.lastHandIds = currentHandIds;
        elPlayerHand.innerHTML = '';
        state.playerHand.forEach((c) => {
          const cardEl = createCardElement(c, false);
          cardEl.dataset.month = c.month;
          cardEl.addEventListener('click', () => handlePlayerCardClick(c, cardEl));
          elPlayerHand.appendChild(cardEl);
        });
      }

      const fieldMonths = new Set(state.field.map((c) => c.month));
      const canPlay = state.turn === 'player' && !state.busy;
      elPlayerHand.querySelectorAll('.hwatu-card').forEach((cardEl) => {
        const m = Number(cardEl.dataset.month);
        cardEl.classList.toggle('playable', canPlay);
        cardEl.classList.toggle('match-hint', canPlay && fieldMonths.has(m));
      });

      renderCapturedArea(elPlayerCap, state.playerCap);
      renderCapturedArea(elAiCap, state.aiCap);

      const pEval = evaluateCards(state.playerCap, 'player');
      const aEval = evaluateCards(state.aiCap, 'ai');

      if (gameMode === 'yukbaek') {
        elPlayerScore.textContent = `${pEval.total}점 (누적 ${yukbaekTotal.player + pEval.total}/600)`;
        elAiScore.textContent = `${aEval.total}점 (누적 ${yukbaekTotal.ai + aEval.total}/600)`;
      } else {
        elPlayerScore.textContent = `${pEval.total}점`;
        elAiScore.textContent = `${aEval.total}점`;
      }

      const pExtraTags = [];
      if (gameMode === 'godori' && state.playerMult > 1) pExtraTags.push(`<span class="yok-tag">흔들기/폭탄 ×${state.playerMult}</span>`);
      if (gameMode === 'godori' && state.playerBombTurns > 0) pExtraTags.push(`<span class="yok-tag">폭탄 빈턴(${state.playerBombTurns})</span>`);
      elPlayerYok.innerHTML = pExtraTags.join('') + pEval.bonuses.map((b) => `<span class="yok-tag">${b.name} +${b.pts}</span>`).join('');

      const aExtraTags = [];
      if (gameMode === 'godori' && state.aiMult > 1) aExtraTags.push(`<span class="yok-tag">흔들기/폭탄 ×${state.aiMult}</span>`);
      elAiYok.innerHTML = aExtraTags.join('') + aEval.bonuses.map((b) => `<span class="yok-tag">${b.name} +${b.pts}</span>`).join('');

      if (state.turn === 'player') {
        elTurnPlayer.style.display = 'inline';
        elTurnPlayer.textContent = (gameMode === 'godori' && state.playerBombTurns > 0)
          ? '● 내 차례 (폭탄 빈턴! 패 아무거나 클릭)'
          : '● 내 차례 (패를 누르세요)';
      } else {
        elTurnPlayer.style.display = 'none';
      }
      elTurnAi.style.display = state.turn === 'ai' ? 'inline' : 'none';
    }

    function renderCapturedArea(container, cards) {
      container.innerHTML = '';
      const groups = [
        { label: '광', list: cards.filter((c) => c.type === 'kwang') },
        { label: '열', list: cards.filter((c) => c.type === 'yeol') },
        { label: '띠', list: cards.filter((c) => c.type === 'tti') },
        { label: '피', list: cards.filter((c) => c.type === 'pi') },
      ];

      groups.forEach((g) => {
        if (g.list.length === 0) return;
        const box = document.createElement('div');
        box.className = 'cap-group';
        let countText = `${g.list.length}`;
        if ((gameMode === 'godori' || gameMode === 'yukbaek') && g.label === '피') {
          const piSum = g.list.reduce((s, c) => s + getPiValue(c), 0);
          if (piSum !== g.list.length) countText = `${piSum}`;
        }
        box.innerHTML = `<span class="cap-label">${g.label}(${countText})</span>`;
        const cardsWrap = document.createElement('div');
        cardsWrap.className = 'cap-cards';
        g.list.forEach((c) => cardsWrap.appendChild(createCardElement(c, true)));
        box.appendChild(cardsWrap);
        container.appendChild(box);
      });
    }

    function promptCardChoice(options, isAi) {
      if (isAi) {
        const sorted = [...options].sort((a, b) => b.points - a.points);
        return Promise.resolve(sorted[0]);
      }
      return new Promise((resolve) => {
        const modal = document.getElementById('choice-modal');
        const box = document.getElementById('choice-container');
        box.innerHTML = '';
        options.forEach((opt) => {
          const el = createCardElement(opt, false);
          el.addEventListener('click', () => {
            sound.playSlap(0.85, true);
            modal.classList.remove('active');
            resolve(opt);
          });
          box.appendChild(el);
        });
        modal.classList.add('active');
      });
    }

    const wait = (ms) => new Promise((res) => setTimeout(res, ms));

    async function executeBombEmptyTurn(who) {
      const mySession = gameSessionId;
      state.busy = true;
      const isAi = who === 'ai';
      const cap = isAi ? state.aiCap : state.playerCap;

      if (isAi) state.aiBombTurns--;
      else state.playerBombTurns--;

      showToast(`💣 ${isAi ? 'AI' : '나'} 폭탄 빈 턴! 화투 더미만 뒤집습니다.`);
      const drawnCard = state.deck.pop();
      let drawnMatches = [];
      if (drawnCard) {
        drawnMatches = state.field.filter((c) => c.month === drawnCard.month);
        const deckPos = getElementCenter(document.getElementById('deck-visual'));
        const drawnTargetPos = getFieldTargetPos(drawnCard.month);

        renderAll();
        await animateCardFly(drawnCard, deckPos, drawnTargetPos, 360, false);
        if (mySession !== gameSessionId) return;

        drawnCard._justSlammed = true;
        state.field.push(drawnCard);
        renderAll();

        if (drawnMatches.length > 0) {
          sound.playClashSpark();
          spawnSupermanStarClash(drawnTargetPos.x, drawnTargetPos.y);
          await wait(420);
        } else {
          sound.playFlip();
          await wait(260);
        }
        if (mySession !== gameSessionId) return;

        const wonCards = [];
        if (drawnMatches.length === 1) {
          wonCards.push(drawnCard, drawnMatches[0]);
          state.field = state.field.filter((c) => c.id !== drawnCard.id && c.id !== drawnMatches[0].id);
        } else if (drawnMatches.length === 2) {
          const chosen = await promptCardChoice(drawnMatches, isAi);
          if (mySession !== gameSessionId) return;
          wonCards.push(drawnCard, chosen);
          state.field = state.field.filter((c) => c.id !== drawnCard.id && c.id !== chosen.id);
        } else if (drawnMatches.length === 3) {
          wonCards.push(drawnCard, ...drawnMatches);
          state.field = state.field.filter((c) => c.month !== drawnCard.month);
        }

        if (wonCards.length > 0) {
          const destPos = getElementCenter(isAi ? elAiCap : elPlayerCap);
          await animateCardFly(drawnCard, drawnTargetPos, destPos, 360, true);
          if (mySession !== gameSessionId) return;
          cap.push(...wonCards);
          sound.playSlap(0.85, true);
          checkNewBonus(who);
        }
      }

      renderAll();
      await afterTurnCheck(who, mySession);
    }

    async function executeTurn(who, playedCard, sourceEl = null, isBomb = false) {
      const mySession = gameSessionId;
      state.busy = true;
      const isAi = who === 'ai';
      const hand = isAi ? state.aiHand : state.playerHand;
      const cap = isAi ? state.aiCap : state.playerCap;

      const startPos = sourceEl
        ? getElementCenter(sourceEl)
        : getElementCenter(isAi ? elAiHand : elPlayerHand);

      let cardsToPlay = [playedCard];
      if (isBomb) {
        cardsToPlay = hand.filter((c) => c.month === playedCard.month);
        for (let i = hand.length - 1; i >= 0; i--) {
          if (hand[i].month === playedCard.month) hand.splice(i, 1);
        }
        if (isAi) {
          state.aiMult *= 2;
          state.aiBombTurns += 2;
        } else {
          state.playerMult *= 2;
          state.playerBombTurns += 2;
        }
        sound.playBonus();
        showToast(`💣 ${isAi ? 'AI' : '나'} 폭탄 투하! (점수 2배 + 피 1장 뺏기 + 빈 턴 2회)`);
      } else {
        const idx = hand.findIndex((c) => c.id === playedCard.id);
        if (idx > -1) hand.splice(idx, 1);
      }

      const handMatches = state.field.filter((c) => c.month === playedCard.month);
      const targetFieldPos = getFieldTargetPos(playedCard.month);

      renderAll();
      await animateCardFly(playedCard, startPos, targetFieldPos, 350, false);
      if (mySession !== gameSessionId) return;

      cardsToPlay.forEach((c) => {
        c._justSlammed = true;
        state.field.push(c);
      });
      renderAll();

      if (handMatches.length > 0 || isBomb) {
        sound.playClashSpark();
        spawnSupermanStarClash(targetFieldPos.x, targetFieldPos.y);
        await wait(380);
      } else {
        sound.playSlap(0.95, false);
        await wait(240);
      }
      if (mySession !== gameSessionId) return;

      const drawnCard = state.deck.pop();
      let drawnMatches = [];
      if (drawnCard) {
        drawnMatches = state.field.filter((c) => c.month === drawnCard.month);
        const deckPos = getElementCenter(document.getElementById('deck-visual'));
        const drawnTargetPos = getFieldTargetPos(drawnCard.month);

        renderAll();
        await animateCardFly(drawnCard, deckPos, drawnTargetPos, 360, false);
        if (mySession !== gameSessionId) return;

        drawnCard._justSlammed = true;
        state.field.push(drawnCard);
        renderAll();

        if (drawnMatches.length > 0) {
          sound.playClashSpark();
          spawnSupermanStarClash(drawnTargetPos.x, drawnTargetPos.y);
          await wait(420);
        } else {
          sound.playFlip();
          await wait(260);
        }
        if (mySession !== gameSessionId) return;
      }

      const wonCards = [];

      if (isBomb) {
        const bombAll = state.field.filter((c) => c.month === playedCard.month);
        wonCards.push(...bombAll);
        state.field = state.field.filter((c) => c.month !== playedCard.month);
        stealOpponentPi(who, 1);

        if (drawnCard && drawnCard.month !== playedCard.month) {
          if (drawnMatches.length === 1) {
            wonCards.push(drawnCard, drawnMatches[0]);
            state.field = state.field.filter((c) => c.id !== drawnCard.id && c.id !== drawnMatches[0].id);
          } else if (drawnMatches.length === 2) {
            const chosen = await promptCardChoice(drawnMatches, isAi);
            if (mySession !== gameSessionId) return;
            wonCards.push(drawnCard, chosen);
            state.field = state.field.filter((c) => c.id !== drawnCard.id && c.id !== chosen.id);
          } else if (drawnMatches.length === 3) {
            wonCards.push(drawnCard, ...drawnMatches);
            state.field = state.field.filter((c) => c.month !== drawnCard.month);
          }
        }
      } else if (drawnCard && playedCard.month === drawnCard.month) {
        const allSame = state.field.filter((c) => c.month === playedCard.month);
        if (allSame.length === 2) {
          wonCards.push(...allSame);
          state.field = state.field.filter((c) => c.month !== playedCard.month);
          if (gameMode === 'godori') {
            const stolen = stealOpponentPi(who, 1);
            showToast(`💥 ${isAi ? 'AI' : '나'} 쪽! ${playedCard.month}월 획득${stolen ? ' + 피 1장 뺏음!' : ''}`);
          } else {
            showToast(`💥 ${isAi ? 'AI' : '나'} 쪽! ${playedCard.month}월 2장 획득!`);
          }
        } else if (allSame.length === 3) {
          showToast(`💦 ${isAi ? 'AI' : '나'} 뻑! ${playedCard.month}월 3장 쌓임`);
        } else if (allSame.length === 4) {
          wonCards.push(...allSame);
          state.field = state.field.filter((c) => c.month !== playedCard.month);
          if (gameMode === 'godori') {
            const stolen = stealOpponentPi(who, 1);
            showToast(`🔥 ${isAi ? 'AI' : '나'} 따닥! 4장 획득${stolen ? ' + 피 1장 뺏음!' : ''}`);
          } else {
            showToast(`🔥 ${isAi ? 'AI' : '나'} 따닥! ${playedCard.month}월 4장 모두 획득!`);
          }
        }
      } else {
        if (handMatches.length === 1) {
          wonCards.push(playedCard, handMatches[0]);
          state.field = state.field.filter((c) => c.id !== playedCard.id && c.id !== handMatches[0].id);
        } else if (handMatches.length === 2) {
          const chosen = await promptCardChoice(handMatches, isAi);
          if (mySession !== gameSessionId) return;
          wonCards.push(playedCard, chosen);
          state.field = state.field.filter((c) => c.id !== playedCard.id && c.id !== chosen.id);
        } else if (handMatches.length === 3) {
          wonCards.push(playedCard, ...handMatches);
          state.field = state.field.filter((c) => c.month !== playedCard.month);
          if (gameMode === 'godori') stealOpponentPi(who, 1);
        }

        if (drawnCard) {
          if (drawnMatches.length === 1) {
            wonCards.push(drawnCard, drawnMatches[0]);
            state.field = state.field.filter((c) => c.id !== drawnCard.id && c.id !== drawnMatches[0].id);
          } else if (drawnMatches.length === 2) {
            const chosen = await promptCardChoice(drawnMatches, isAi);
            if (mySession !== gameSessionId) return;
            wonCards.push(drawnCard, chosen);
            state.field = state.field.filter((c) => c.id !== drawnCard.id && c.id !== chosen.id);
          } else if (drawnMatches.length === 3) {
            wonCards.push(drawnCard, ...drawnMatches);
            state.field = state.field.filter((c) => c.month !== drawnCard.month);
            if (gameMode === 'godori') stealOpponentPi(who, 1);
          }
        }
      }

      if (wonCards.length > 0) {
        const capDestEl = isAi ? elAiCap : elPlayerCap;
        const destPos = getElementCenter(capDestEl);

        const cardOrigins = wonCards.map((wc) => {
          const dom = elFieldGrid.querySelector(`.hwatu-card[data-id="${wc.id}"]`);
          return { card: wc, pos: dom ? getElementCenter(dom) : getElementCenter(elFieldGrid) };
        });

        renderAll();

        await Promise.all(
          cardOrigins.map((item, i) =>
            wait(i * 65).then(() => animateCardFly(item.card, item.pos, destPos, 380, true))
          )
        );
        if (mySession !== gameSessionId) return;

        cap.push(...wonCards);
        sound.playSlap(0.85, true);
        checkNewBonus(who);
      }

      renderAll();
      await afterTurnCheck(who, mySession);
    }

    async function afterTurnCheck(who, mySession) {
      await wait(220);
      if (mySession !== gameSessionId) return;

      const isAi = who === 'ai';

      // 고도리 모드: 7점 이상 달성 시 고 / 스톱 판정
      if (gameMode === 'godori') {
        const curEval = evaluateCards(isAi ? state.aiCap : state.playerCap, who);
        const lastGoScore = isAi ? state.aiLastGoScore : state.playerLastGoScore;
        const hasCardsLeft = isAi
          ? (state.playerHand.length > 0 || state.playerBombTurns > 0)
          : (state.aiHand.length > 0 || state.aiBombTurns > 0);

        if (curEval.total >= 7 && curEval.total > lastGoScore) {
          if (!hasCardsLeft) {
            finishGame(who);
            return;
          }

          if (isAi) {
            const pEval = evaluateCards(state.playerCap, 'player');
            if (pEval.total >= 5 || state.aiGo >= 1 || state.deck.length <= 4) {
              showToast('🤖 AI: "스톱!"');
              await wait(600);
              finishGame('ai');
              return;
            } else {
              state.aiGo++;
              state.aiLastGoScore = curEval.total;
              sound.playBonus();
              showToast(`🔥 AI: "${state.aiGo}고!" 선언!`);
              renderAll();
              await wait(600);
            }
          } else {
            const choice = await promptGodoriChoice(
              `🎉 ${curEval.total}점 달성! (현재 ${state.playerGo}고)`,
              `<strong>스톱</strong>하면 즉시 승리하며,<br><strong>고(Go)</strong>를 외치면 점수를 더 불릴 수 있습니다!`,
              [
                { label: '🔥 고 (Go)', value: 'go', className: 'btn-go' },
                { label: '🛑 스톱 (승리)', value: 'stop', className: 'btn-stop' }
              ]
            );
            if (mySession !== gameSessionId) return;

            if (choice === 'stop') {
              finishGame('player');
              return;
            } else {
              state.playerGo++;
              state.playerLastGoScore = curEval.total;
              sound.playBonus();
              showToast(`🔥 나: "${state.playerGo}고!" 선언!`);
              renderAll();
              await wait(450);
            }
          }
        }
      }

      const pDone = state.playerHand.length === 0 && state.playerBombTurns === 0;
      const aDone = state.aiHand.length === 0 && state.aiBombTurns === 0;
      if (pDone && aDone) {
        finishGame(null);
        return;
      }

      state.turn = isAi ? 'player' : 'ai';
      state.busy = false;
      renderAll();

      if (state.turn === 'ai') {
        await wait(520);
        if (mySession !== gameSessionId) return;
        runAiTurn();
      }
    }

    async function handlePlayerCardClick(card, cardEl) {
      if (state.turn !== 'player' || state.busy) return;

      if (gameMode === 'godori' && state.playerBombTurns > 0) {
        executeBombEmptyTurn('player');
        return;
      }

      if (gameMode === 'godori') {
        const sameInHand = state.playerHand.filter((c) => c.month === card.month);
        const sameOnField = state.field.filter((c) => c.month === card.month);

        if (sameInHand.length === 3 && sameOnField.length === 1) {
          const useBomb = await promptGodoriChoice(
            `💣 ${card.month}월 폭탄 가능!`,
            `손에 ${card.month}월 3장, 바닥에 1장이 있습니다.<br>폭탄을 터뜨려 4장을 싹쓸이할까요? (점수 2배 + 상대 피 1장)`,
            [
              { label: '💣 폭탄 투하!', value: true, className: 'btn-go' },
              { label: '1장만 내기', value: false, className: 'btn-stop' }
            ]
          );
          if (useBomb) {
            executeTurn('player', card, cardEl, true);
            return;
          }
        } else if (sameInHand.length === 3 && sameOnField.length === 0 && !state.shakenMonths.has(`p_${card.month}`)) {
          const useShake = await promptGodoriChoice(
            `👋 ${card.month}월 흔들기 가능!`,
            `손에 ${card.month}월이 3장 있습니다.<br>흔들기를 선언하면 최종 점수가 2배가 됩니다!`,
            [
              { label: '👋 흔들기 (2배)', value: true, className: 'btn-go' },
              { label: '그냥 내기', value: false, className: 'btn-stop' }
            ]
          );
          if (useShake) {
            state.shakenMonths.add(`p_${card.month}`);
            state.playerMult *= 2;
            sound.playBonus();
            showToast(`👋 나 [${card.month}월] 흔들기 선언! (점수 2배)`);
            renderAll();
          }
        }
      }

      executeTurn('player', card, cardEl, false);
    }

    function runAiTurn() {
      if (gameMode === 'godori' && state.aiBombTurns > 0) {
        executeBombEmptyTurn('ai');
        return;
      }
      if (state.aiHand.length === 0) return;

      const fieldMonths = new Map();
      state.field.forEach((c) => {
        if (!fieldMonths.has(c.month)) fieldMonths.set(c.month, []);
        fieldMonths.get(c.month).push(c);
      });

      if (gameMode === 'godori') {
        const handCounts = {};
        state.aiHand.forEach((c) => { handCounts[c.month] = (handCounts[c.month] || 0) + 1; });
        for (const mStr of Object.keys(handCounts)) {
          const m = Number(mStr);
          if (handCounts[m] === 3) {
            const fMatch = fieldMonths.get(m) || [];
            const targetCard = state.aiHand.find((c) => c.month === m);
            if (fMatch.length === 1) {
              executeTurn('ai', targetCard, elAiHand, true);
              return;
            } else if (fMatch.length === 0 && !state.shakenMonths.has(`a_${m}`)) {
              state.shakenMonths.add(`a_${m}`);
              state.aiMult *= 2;
              sound.playBonus();
              showToast(`👋 AI [${m}월] 흔들기 선언! (점수 2배)`);
              renderAll();
            }
          }
        }
      }

      let bestCard = state.aiHand[0];
      let bestScore = -999;

      state.aiHand.forEach((c) => {
        const matches = fieldMonths.get(c.month) || [];
        let priority = matches.length > 0 ? c.points : -c.points;
        if (matches.length === 1 || matches.length === 3) {
          priority += 100 + matches.reduce((s, m) => s + m.points, 0);
        } else if (matches.length === 2) {
          priority += 80 + Math.max(...matches.map((m) => m.points));
        }
        if (priority > bestScore) {
          bestScore = priority;
          bestCard = c;
        }
      });

      executeTurn('ai', bestCard, elAiHand, false);
    }

    function finishGame(godoriWinner = null) {
      state.busy = true;
      const titleEl = document.getElementById('result-title');
      const subEl = document.getElementById('result-subtitle');
      const tbody = document.getElementById('result-tbody');
      const againBtn = document.getElementById('btn-play-again');
      againBtn.textContent = '다시 한 판 치기';

      if (gameMode === 'minhwatu') {
        const pEval = evaluateMinhwatu(state.playerCap);
        const aEval = evaluateMinhwatu(state.aiCap);
        const pTotal = pEval.total;
        const aTotal = aEval.total;
        const diff = pTotal - aTotal;

        const coinDiff = diff * 10;
        subEl.textContent = `점당 10원 정산 — 이번 판 코인 변동: ${coinDiff >= 0 ? '+' : ''}${coinDiff.toLocaleString()}원`;
        if (diff > 0) {
          nextStarter = 'player';
          lastStartReason = 'win';
          addPlayerCoins(coinDiff);
          titleEl.textContent = `🏆 승리! (+${diff}점 차 / +${coinDiff.toLocaleString()}원)`;
          sound.playBonus();
        } else if (diff < 0) {
          nextStarter = 'ai';
          lastStartReason = 'win';
          addPlayerCoins(coinDiff);
          titleEl.textContent = `😢 패배 (${diff}점 차 / ${coinDiff.toLocaleString()}원)`;
        } else {
          nextStarter = roundStarter;
          lastStartReason = 'draw';
          titleEl.textContent = `🤝 무승부 (${pTotal}점 동점 / 0원)`;
        }

        tbody.innerHTML = `
          <tr>
            <td><strong>👤 나</strong></td>
            <td>${pEval.basePoints}점</td>
            <td>+${pEval.bonusPoints}점 ${pEval.bonuses.length ? `(${pEval.bonuses.map(b => b.name).join(',')})` : ''}</td>
            <td style="color:${diff >= 0 ? '#ffeb3b' : '#ff8a80'}; font-weight:bold;">${pTotal}점</td>
          </tr>
          <tr>
            <td><strong>🤖 AI</strong></td>
            <td>${aEval.basePoints}점</td>
            <td>+${aEval.bonusPoints}점 ${aEval.bonuses.length ? `(${aEval.bonuses.map(b => b.name).join(',')})` : ''}</td>
            <td style="color:${diff <= 0 ? '#ffeb3b' : '#ff8a80'}; font-weight:bold;">${aTotal}점</td>
          </tr>
        `;
      } else if (gameMode === 'yukbaek') {
        // 2인 육백 누적 정산 및 오백 깎기(-100점) 판정
        const pEval = evaluateYukbaek(state.playerCap);
        const aEval = evaluateYukbaek(state.aiCap);

        let pNewCum = yukbaekTotal.player + pEval.total;
        let aNewCum = yukbaekTotal.ai + aEval.total;
        let pPenaltyText = '';
        let aPenaltyText = '';

        // 500~590점 사이에 걸리면 100점 삭감
        if (pNewCum >= 500 && pNewCum < 600) {
          pNewCum -= 100;
          pPenaltyText = ' (오백 깎기 -100!)';
        }
        if (aNewCum >= 500 && aNewCum < 600) {
          aNewCum -= 100;
          aPenaltyText = ' (오백 깎기 -100!)';
        }

        yukbaekTotal.player = pNewCum;
        yukbaekTotal.ai = aNewCum;

        if (pEval.total > aEval.total) {
          nextStarter = 'player';
          lastStartReason = 'win';
        } else if (aEval.total > pEval.total) {
          nextStarter = 'ai';
          lastStartReason = 'win';
        } else {
          nextStarter = roundStarter;
          lastStartReason = 'draw';
        }

        if (pNewCum >= 600 || aNewCum >= 600) {
          if (pNewCum >= aNewCum) {
            addPlayerCoins(2000);
            titleEl.textContent = `🏆 육백 최종 승리! (${pNewCum}점 / +2,000원)`;
            sound.playBonus();
          } else {
            addPlayerCoins(-2000);
            titleEl.textContent = `😢 AI 육백 최종 승리 (${aNewCum}점 / -2,000원)`;
          }
          subEl.textContent = '누적 600점 달성으로 대국이 종료되었습니다! (대국 상금 2,000원 정산)';

          againBtn.textContent = '새 600점 대국 시작';
          yukbaekTotal = { player: 0, ai: 0 };
          nextStarter = null;
        } else {
          titleEl.textContent = `💯 이번 판 정산 (목표 600점)`;
          subEl.textContent = `누적 점수 — 나: ${pNewCum}점${pPenaltyText} / AI: ${aNewCum}점${aPenaltyText}`;
          againBtn.textContent = '다음 판 계속 치기';
          if (pPenaltyText || aPenaltyText) sound.playSlap(0.7, false);
          else sound.playBonus();
        }

        tbody.innerHTML = `
          <tr>
            <td><strong>👤 나</strong></td>
            <td>이번 판 ${pEval.total}점</td>
            <td>+${pEval.bonusPoints}점 ${pEval.bonuses.length ? `(${pEval.bonuses.map(b => b.name).join(',')})` : ''}</td>
            <td style="color:#ffeb3b; font-weight:bold;">누적 ${pNewCum}점${pPenaltyText}</td>
          </tr>
          <tr>
            <td><strong>🤖 AI</strong></td>
            <td>이번 판 ${aEval.total}점</td>
            <td>+${aEval.bonusPoints}점 ${aEval.bonuses.length ? `(${aEval.bonuses.map(b => b.name).join(',')})` : ''}</td>
            <td style="color:#ffeb3b; font-weight:bold;">누적 ${aNewCum}점${aPenaltyText}</td>
          </tr>
        `;
      } else {
        // 2인 고도리 최종 배수 및 박(피박·광박) 정산
        const pEval = evaluateGodori(state.playerCap, state.playerGo);
        const aEval = evaluateGodori(state.aiCap, state.aiGo);

        if (!godoriWinner) {
          nextStarter = roundStarter;
          lastStartReason = 'draw';
          titleEl.textContent = '🤝 나가리 (7점 미달 무승부)';
          subEl.textContent = '양쪽 모두 7점을 달성하지 못해 무승부 처리됩니다.';
          tbody.innerHTML = `
            <tr><td><strong>👤 나</strong></td><td>${pEval.basePoints}점</td><td>${pEval.bonuses.map(b => b.name).join(', ') || '-'}</td><td>${pEval.total}점</td></tr>
            <tr><td><strong>🤖 AI</strong></td><td>${aEval.basePoints}점</td><td>${aEval.bonuses.map(b => b.name).join(', ') || '-'}</td><td>${aEval.total}점</td></tr>
          `;
        } else {
          const isPlayerWin = godoriWinner === 'player';
          const winEval = isPlayerWin ? pEval : aEval;
          const loseEval = isPlayerWin ? aEval : pEval;
          const winGo = isPlayerWin ? state.playerGo : state.aiGo;
          let mult = isPlayerWin ? state.playerMult : state.aiMult;
          const multReasons = [];

          if (mult > 1) multReasons.push(`흔들기/폭탄 ×${mult}`);
          if (winGo >= 3) {
            const goMult = Math.pow(2, winGo - 2);
            mult *= goMult;
            multReasons.push(`${winGo}고 ×${goMult}`);
          }
          if (winEval.piPts > 0 && loseEval.piCount <= 7) {
            mult *= 2;
            multReasons.push('피박 ×2');
          }
          if (winEval.kwangPts > 0 && loseEval.kwangCount === 0) {
            mult *= 2;
            multReasons.push('광박 ×2');
          }

          const finalScore = winEval.total * mult;
          nextStarter = godoriWinner;
          lastStartReason = 'win';

          const godoriCoin = finalScore * 100;

          if (isPlayerWin) {
            addPlayerCoins(godoriCoin);
            titleEl.textContent = `🏆 고도리 승리! (${finalScore}점 × 100원 = +${godoriCoin.toLocaleString()}원)`;
            sound.playBonus();
          } else {
            addPlayerCoins(-godoriCoin);
            titleEl.textContent = `😢 AI 스톱 패배 (${finalScore}점 × 100원 = -${godoriCoin.toLocaleString()}원)`;
          }
          subEl.textContent = multReasons.length > 0
            ? `적용 배수: ${multReasons.join(' / ')} (총 ×${mult}배 · 점당 100원)`
            : '기본 점수 + 고 보너스 정산 결과입니다. (점당 100원)';

          tbody.innerHTML = `
            <tr>
              <td><strong>${isPlayerWin ? '👤 나 (승)' : '🤖 AI (승)'}</strong></td>
              <td>${winEval.total}점</td>
              <td>×${mult}배 (${multReasons.join(', ') || '단배'})</td>
              <td style="color:#ffeb3b; font-weight:bold;">${finalScore}점</td>
            </tr>
            <tr>
              <td><strong>${isPlayerWin ? '🤖 AI (패)' : '👤 나 (패)'}</strong></td>
              <td>${loseEval.total}점</td>
              <td>광 ${loseEval.kwangCount}장 / 피 ${loseEval.piCount}장</td>
              <td style="color:#ff8a80;">패배</td>
            </tr>
          `;
        }
      }

      document.getElementById('result-modal').classList.add('active');
    }

    // 상단 게임 종목 선택 메뉴 열기/닫기 및 선택 이벤트
    const elModeDropdown = document.getElementById('mode-dropdown');

    elModeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playFlip();
      elModeDropdown.classList.toggle('open');
    });

    document.addEventListener('click', () => {
      elModeDropdown.classList.remove('open');
    });

    elModeDropdown.querySelectorAll('.mode-option').forEach((optBtn) => {
      optBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const selectedMode = optBtn.dataset.mode;
        elModeDropdown.classList.remove('open');

        if (selectedMode === gameMode) return;

        sound.playSlap(0.85, true);

        elModeDropdown.querySelectorAll('.mode-option').forEach((b) => b.classList.remove('active'));
        optBtn.classList.add('active');
        elModeBtn.classList.remove('godori-mode', 'yukbaek-mode', 'jgt-mode', 'seotda-mode');

        const mainBoard = document.getElementById('game-board');
        const jgtBoard = document.getElementById('jgt-board');
        const seotdaBoard = document.getElementById('seotda-board');

        if (selectedMode === 'jitgottaeng') {
          gameMode = 'jitgottaeng';
          elModeBtn.textContent = '2인 짓고땡 ▼';
          elModeBtn.classList.add('jgt-mode');
          document.title = '전통 짓고땡 - AI 대전';
          mainBoard.style.display = 'none';
          seotdaBoard.style.display = 'none';
          jgtBoard.style.display = 'flex';
          startJitgottaengGame();
          return;
        } else if (selectedMode === 'seotda') {
          gameMode = 'seotda';
          elModeBtn.textContent = '2인 섯다 ▼';
          elModeBtn.classList.add('seotda-mode');
          document.title = '전통 섯다 - AI 대전';
          mainBoard.style.display = 'none';
          jgtBoard.style.display = 'none';
          seotdaBoard.style.display = 'flex';
          startSeotdaGame();
          return;
        } else {
          mainBoard.style.display = 'flex';
          jgtBoard.style.display = 'none';
          seotdaBoard.style.display = 'none';
        }

        if (selectedMode === 'godori') {
          gameMode = 'godori';
          elModeBtn.textContent = '2인 고도리 ▼';
          elModeBtn.classList.add('godori-mode');
          document.title = '전통 고도리(맞고) - AI 대전';
          showToast('🕊️ [2인 고도리] 모드로 전환! (7점 스톱 · 폭탄 · 흔들기 적용)');
        } else if (selectedMode === 'yukbaek') {
          gameMode = 'yukbaek';
          yukbaekTotal = { player: 0, ai: 0 };
          elModeBtn.textContent = '2인 육백 ▼';
          elModeBtn.classList.add('yukbaek-mode');
          document.title = '전통 육백(600) - AI 대전';
          showToast('💯 [2인 육백] 모드로 전환! (누적 600점 선취 · 500점대 100점 삭감)');
        } else if (selectedMode === 'minhwatu') {
          gameMode = 'minhwatu';
          elModeBtn.textContent = '2인 민화투 ▼';
          document.title = '전통 민화투 - AI 대전';
          showToast('🎴 [2인 민화투] 모드로 전환!');
        }

        nextStarter = null;
        initGame();

      });
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      sound.playSlap(0.75, false);
      if (gameMode === 'jitgottaeng') {
        startJitgottaengGame();
        return;
      }
      if (gameMode === 'seotda') {
        startSeotdaGame();
        return;
      }
      if (gameMode === 'yukbaek') {
        yukbaekTotal = { player: 0, ai: 0 };
        nextStarter = null;
      }
      initGame();
    });

    document.getElementById('btn-play-again').addEventListener('click', () => {
      sound.playSlap(0.75, false);
      initGame();
    });
    document.getElementById('btn-rules').addEventListener('click', () => {
      document.getElementById('rules-modal').classList.add('active');
    });
    document.getElementById('btn-close-rules').addEventListener('click', () => {
      document.getElementById('rules-modal').classList.remove('active');
    });
    document.getElementById('btn-jokbo')?.addEventListener('click', () => {
      sound.playFlip();
      document.getElementById('jokbo-modal').classList.add('active');
    });
    document.getElementById('btn-close-jokbo')?.addEventListener('click', () => {
      sound.playFlip();
      document.getElementById('jokbo-modal').classList.remove('active');
    });

    window.addEventListener('DOMContentLoaded', () => {
      startJitgottaengGame();
      restoreCardsFromDB();
    });
