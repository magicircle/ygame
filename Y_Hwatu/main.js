
    /**
     * 5. 2인 민화투 게임 엔진 (보완된 셔플 + 선/후공 결정 + 일반 점수 비교 승패 판정)
     */
    let gameSessionId = 0;
    let nextStarter = null;      // 다음 판 선공 ('player' | 'ai' | null)
    let roundStarter = 'player'; // 현재 판에 선공한 쪽 (비겼을 때 유지용)
    let lastStartReason = null;  // 'win' | 'draw' | null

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
      lastHandIds: ''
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

    let toastTimer = null;
    function showToast(msg) {
      elToast.textContent = msg;
      elToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => elToast.classList.remove('show'), 2000);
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
      state.busy = true;


      document.getElementById('result-modal').classList.remove('active');
      document.getElementById('choice-modal').classList.remove('active');
      document.getElementById('starter-modal').classList.remove('active');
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

    function evaluateCards(cards) {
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

      return { basePoints, bonuses, bonusPoints };
    }

    function checkNewBonus(who) {
      const evalRes = evaluateCards(who === 'player' ? state.playerCap : state.aiCap);
      const prevSet = who === 'player' ? state.prevPlayerBonus : state.prevAiBonus;
      evalRes.bonuses.forEach((b) => {
        if (!prevSet.has(b.key)) {
          prevSet.add(b.key);
          sound.playBonus();
          showToast(`🎉 ${who === 'player' ? '나' : 'AI'} [${b.name}] 완성! (+${b.pts}점)`);
        }
      });
    }

    function syncFieldSlots() {
      const activeMonths = new Set(state.field.map((c) => c.month));
      // 먹어서 없어진 월은 그 자리를 null(빈칸)로 비움
      for (let i = 0; i < state.fieldSlots.length; i++) {
        const m = state.fieldSlots[i];
        if (m !== null && !activeMonths.has(m)) {
          state.fieldSlots[i] = null;
        }
      }
      // 새로 깔린 패(더미 등)는 비어있는 가장 앞자리에 채움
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

      // 1. 바닥패: 고정 슬롯 유지 (빈 자리는 투명 슬롯으로 유지하여 떨림 방지)
      syncFieldSlots();
      elFieldGrid.querySelectorAll('.field-slot').forEach((el) => el.remove());

      const groupedField = new Map();
      state.field.forEach((c) => {
        if (!groupedField.has(c.month)) groupedField.set(c.month, []);
        groupedField.get(c.month).push(c);
      });

      // 실제 카드가 있는 마지막 슬롯까지만 그려서 불필요한 여백 방지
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

      // 2. AI 손패
      elAiHand.innerHTML = '';
      state.aiHand.forEach(() => {
        const back = document.createElement('div');
        back.className = 'card-back';
        elAiHand.appendChild(back);
      });

      // 3. 내 손패: 패 구성이 바뀐 경우에만 새로 그림 (스마트폰 깜빡임/들썩임 제거)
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

      // 턴 상태에 따라 기존 카드의 테두리 클래스만 부드럽게 변경
      const fieldMonths = new Set(state.field.map((c) => c.month));
      const canPlay = state.turn === 'player' && !state.busy;
      elPlayerHand.querySelectorAll('.hwatu-card').forEach((cardEl) => {
        const m = Number(cardEl.dataset.month);
        cardEl.classList.toggle('playable', canPlay);
        cardEl.classList.toggle('match-hint', canPlay && fieldMonths.has(m));
      });

      renderCapturedArea(elPlayerCap, state.playerCap);
      renderCapturedArea(elAiCap, state.aiCap);

      const pEval = evaluateCards(state.playerCap);
      const aEval = evaluateCards(state.aiCap);

      elPlayerScore.textContent = `${pEval.basePoints + pEval.bonusPoints}점`;
      elAiScore.textContent = `${aEval.basePoints + aEval.bonusPoints}점`;

      elPlayerYok.innerHTML = pEval.bonuses.map((b) => `<span class="yok-tag">${b.name} +${b.pts}</span>`).join('');
      elAiYok.innerHTML = aEval.bonuses.map((b) => `<span class="yok-tag">${b.name} +${b.pts}</span>`).join('');

      elTurnPlayer.style.display = state.turn === 'player' ? 'inline' : 'none';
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
        box.innerHTML = `<span class="cap-label">${g.label}(${g.list.length})</span>`;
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

    async function executeTurn(who, playedCard, sourceEl = null) {
      const mySession = gameSessionId;
      state.busy = true;
      const isAi = who === 'ai';
      const hand = isAi ? state.aiHand : state.playerHand;
      const cap = isAi ? state.aiCap : state.playerCap;

      const startPos = sourceEl
        ? getElementCenter(sourceEl)
        : getElementCenter(isAi ? elAiHand : elPlayerHand);

      const idx = hand.findIndex((c) => c.id === playedCard.id);
      if (idx > -1) hand.splice(idx, 1);

      const handMatches = state.field.filter((c) => c.month === playedCard.month);
      const targetFieldPos = getFieldTargetPos(playedCard.month);

      renderAll();
      await animateCardFly(playedCard, startPos, targetFieldPos, 350, false);
      if (mySession !== gameSessionId) return;

      playedCard._justSlammed = true;
      state.field.push(playedCard);
      renderAll();

      if (handMatches.length > 0) {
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

      if (drawnCard && playedCard.month === drawnCard.month) {
        const allSame = state.field.filter((c) => c.month === playedCard.month);
        if (allSame.length === 2) {
          wonCards.push(...allSame);
          state.field = state.field.filter((c) => c.month !== playedCard.month);
          showToast(`💥 ${isAi ? 'AI' : '나'} 쪽! ${playedCard.month}월 2장 획득!`);
        } else if (allSame.length === 3) {
          showToast(`💦 ${isAi ? 'AI' : '나'} 뻑! ${playedCard.month}월 3장 쌓임`);
        } else if (allSame.length === 4) {
          wonCards.push(...allSame);
          state.field = state.field.filter((c) => c.month !== playedCard.month);
          showToast(`🔥 ${isAi ? 'AI' : '나'} 따닥! ${playedCard.month}월 4장 모두 획득!`);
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
      await wait(220);
      if (mySession !== gameSessionId) return;

      if (state.playerHand.length === 0 && state.aiHand.length === 0) {
        finishGame();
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

    function handlePlayerCardClick(card, cardEl) {
      if (state.turn !== 'player' || state.busy) return;
      executeTurn('player', card, cardEl);
    }

    function runAiTurn() {
      if (state.aiHand.length === 0) return;
      const fieldMonths = new Map();
      state.field.forEach((c) => {
        if (!fieldMonths.has(c.month)) fieldMonths.set(c.month, []);
        fieldMonths.get(c.month).push(c);
      });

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

      executeTurn('ai', bestCard, elAiHand);
    }

    function finishGame() {
      state.busy = true;
      const pEval = evaluateCards(state.playerCap);
      const aEval = evaluateCards(state.aiCap);

      const pTotal = pEval.basePoints + pEval.bonusPoints;
      const aTotal = aEval.basePoints + aEval.bonusPoints;
      const diff = pTotal - aTotal;

      const titleEl = document.getElementById('result-title');
      if (diff > 0) {
        nextStarter = 'player';
        lastStartReason = 'win';
        titleEl.textContent = `🏆 승리! (+${diff}점 차)`;
        sound.playBonus();
      } else if (diff < 0) {
        nextStarter = 'ai';
        lastStartReason = 'win';
        titleEl.textContent = `😢 패배 (${diff}점 차)`;
      } else {
        nextStarter = roundStarter;
        lastStartReason = 'draw';
        titleEl.textContent = `🤝 무승부 (${pTotal}점 동점)`;
      }

      const tbody = document.getElementById('result-tbody');
      tbody.innerHTML = `
        <tr>
          <td><strong>👤 나</strong></td>
          <td>${pEval.basePoints}점</td>
          <td>+${pEval.bonusPoints}점 ${pEval.bonuses.length ? `(${pEval.bonuses.map(b=>b.name).join(',')})` : ''}</td>
          <td style="color:${diff >= 0 ? '#ffeb3b' : '#ff8a80'}; font-weight:bold;">${pTotal}점</td>
        </tr>
        <tr>
          <td><strong>🤖 AI</strong></td>
          <td>${aEval.basePoints}점</td>
          <td>+${aEval.bonusPoints}점 ${aEval.bonuses.length ? `(${aEval.bonuses.map(b=>b.name).join(',')})` : ''}</td>
          <td style="color:${diff <= 0 ? '#ffeb3b' : '#ff8a80'}; font-weight:bold;">${aTotal}점</td>
        </tr>
      `;

      document.getElementById('result-modal').classList.add('active');
    }

    document.getElementById('btn-restart').addEventListener('click', () => {
      sound.playSlap(0.75, false);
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

    initGame();
    restoreCardsFromDB();
