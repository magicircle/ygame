    /**
     * 4. 카드 비행 및 슈퍼맨 별 모양 충돌 스파크 애니메이션 엔진
     */
    const fxLayer = document.getElementById('fx-layer');
    const gameBoard = document.getElementById('game-board');

    function getElementCenter(el) {
      if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    function getFieldTargetPos(month) {
      const existing = elFieldGrid.querySelector(`.hwatu-card[data-month="${month}"]`);
      if (existing) {
        return getElementCenter(existing);
      }
      const emptySlot = elFieldGrid.querySelector('.field-slot.empty');
      if (emptySlot) {
        return getElementCenter(emptySlot);
      }
      const r = elFieldGrid.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    function animateCardFly(card, fromPos, toPos, duration = 360, shrinkToMini = false) {
      return new Promise((resolve) => {
        const flyEl = createCardElement(card, false);
        flyEl.classList.add('flying-card');
        const w = 72;
        const h = 111;
        flyEl.style.left = `${fromPos.x - w / 2}px`;
        flyEl.style.top = `${fromPos.y - h / 2}px`;
        fxLayer.appendChild(flyEl);

        const dx = toPos.x - fromPos.x;
        const dy = toPos.y - fromPos.y;
        const midX = dx * 0.5;
        const midY = dy * 0.5 - 26;

        const anim = flyEl.animate([
          { transform: 'translate(0px, 0px) scale(1) rotate(0deg)', opacity: 1 },
          { transform: `translate(${midX}px, ${midY}px) scale(1.16) rotate(${dx >= 0 ? 10 : -10}deg)`, opacity: 1, offset: 0.52 },
          { transform: `translate(${dx}px, ${dy}px) scale(${shrinkToMini ? 0.42 : 1.03}) rotate(0deg)`, opacity: shrinkToMini ? 0.85 : 1 }
        ], {
          duration,
          easing: 'cubic-bezier(0.22, 0.88, 0.34, 1)',
          fill: 'forwards'
        });

        anim.onfinish = () => {
          flyEl.remove();
          resolve();
        };
      });
    }

    function spawnSupermanStarClash(x, y) {
      const spark = document.createElement('div');
      spark.className = 'superman-clash';
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.innerHTML = `
        <svg viewBox="0 0 120 120" width="100%" height="100%">
          <polygon points="60,2 71,41 114,22 81,55 118,68 78,74 96,114 60,84 24,114 42,74 2,68 39,55 6,22 49,41"
                   fill="#ffeb3b" stroke="#ff5722" stroke-width="3" stroke-linejoin="round"/>
          <polygon points="60,14 67,51 106,60 67,69 60,106 53,69 14,60 53,51"
                   fill="#ffffff"/>
          <polygon points="22,14 25,21 32,22 26,26 28,33 22,28 16,33 18,26 12,22 19,21" fill="#fff59d" stroke="#ff6f00" stroke-width="1"/>
          <polygon points="98,86 100,92 106,93 101,97 103,103 98,99 93,103 95,97 90,93 96,92" fill="#fff59d" stroke="#ff6f00" stroke-width="1"/>
          <circle cx="96" cy="24" r="3.5" fill="#ffffff"/>
          <circle cx="24" cy="94" r="3.5" fill="#ffffff"/>
        </svg>
      `;
      fxLayer.appendChild(spark);

      gameBoard.classList.remove('shake-hit');
      void gameBoard.offsetWidth;
      gameBoard.classList.add('shake-hit');

      setTimeout(() => spark.remove(), 580);
    }
