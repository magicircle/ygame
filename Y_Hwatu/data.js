
    const HWATU_DECK_DATA = [
      { id: 1, month: 1, idxInMonth: 1, type: 'kwang', points: 20, name: '1월 송학 광', row: 0, col: 0 },
      { id: 2, month: 1, idxInMonth: 2, type: 'tti', dan: 'hong', points: 5, name: '1월 홍단', row: 0, col: 1 },
      { id: 3, month: 1, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '1월 피1', row: 0, col: 2 },
      { id: 4, month: 1, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '1월 피2', row: 0, col: 3 },
      { id: 5, month: 2, idxInMonth: 1, type: 'yeol', points: 10, name: '2월 휘파람새', row: 0, col: 4 },
      { id: 6, month: 2, idxInMonth: 2, type: 'tti', dan: 'hong', points: 5, name: '2월 홍단', row: 0, col: 5 },
      { id: 7, month: 2, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '2월 피1', row: 0, col: 6 },
      { id: 8, month: 2, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '2월 피2', row: 0, col: 7 },
      { id: 9, month: 3, idxInMonth: 1, type: 'kwang', points: 20, name: '3월 벚꽃 광', row: 1, col: 0 },
      { id: 10, month: 3, idxInMonth: 2, type: 'tti', dan: 'hong', points: 5, name: '3월 홍단', row: 1, col: 1 },
      { id: 11, month: 3, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '3월 피1', row: 1, col: 2 },
      { id: 12, month: 3, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '3월 피2', row: 1, col: 3 },
      { id: 13, month: 4, idxInMonth: 1, type: 'yeol', points: 10, name: '4월 두견새', row: 1, col: 4 },
      { id: 14, month: 4, idxInMonth: 2, type: 'tti', dan: 'cho', points: 5, name: '4월 초단', row: 1, col: 5 },
      { id: 15, month: 4, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '4월 피1', row: 1, col: 6 },
      { id: 16, month: 4, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '4월 피2', row: 1, col: 7 },
      { id: 17, month: 5, idxInMonth: 1, type: 'yeol', points: 10, name: '5월 창포다리', row: 2, col: 0 },
      { id: 18, month: 5, idxInMonth: 2, type: 'tti', dan: 'cho', points: 5, name: '5월 초단', row: 2, col: 1 },
      { id: 19, month: 5, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '5월 피1', row: 2, col: 2 },
      { id: 20, month: 5, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '5월 피2', row: 2, col: 3 },
      { id: 21, month: 6, idxInMonth: 1, type: 'yeol', points: 10, name: '6월 나비', row: 2, col: 4 },
      { id: 22, month: 6, idxInMonth: 2, type: 'tti', dan: 'cheong', points: 5, name: '6월 청단', row: 2, col: 5 },
      { id: 23, month: 6, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '6월 피1', row: 2, col: 6 },
      { id: 24, month: 6, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '6월 피2', row: 2, col: 7 },
      { id: 25, month: 7, idxInMonth: 1, type: 'yeol', points: 10, name: '7월 멧돼지', row: 3, col: 0 },
      { id: 26, month: 7, idxInMonth: 2, type: 'tti', dan: 'cho', points: 5, name: '7월 초단', row: 3, col: 1 },
      { id: 27, month: 7, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '7월 피1', row: 3, col: 2 },
      { id: 28, month: 7, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '7월 피2', row: 3, col: 3 },
      { id: 29, month: 8, idxInMonth: 1, type: 'kwang', points: 20, name: '8월 보름달 광', row: 3, col: 4 },
      { id: 30, month: 8, idxInMonth: 2, type: 'yeol', points: 10, name: '8월 기러기', row: 3, col: 5 },
      { id: 31, month: 8, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '8월 피1', row: 3, col: 6 },
      { id: 32, month: 8, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '8월 피2', row: 3, col: 7 },
      { id: 33, month: 9, idxInMonth: 1, type: 'yeol', points: 10, name: '9월 국화술잔', row: 4, col: 0 },
      { id: 34, month: 9, idxInMonth: 2, type: 'tti', dan: 'cheong', points: 5, name: '9월 청단', row: 4, col: 1 },
      { id: 35, month: 9, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '9월 피1', row: 4, col: 2 },
      { id: 36, month: 9, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '9월 피2', row: 4, col: 3 },
      { id: 37, month: 10, idxInMonth: 1, type: 'yeol', points: 10, name: '10월 사슴', row: 4, col: 4 },
      { id: 38, month: 10, idxInMonth: 2, type: 'tti', dan: 'cheong', points: 5, name: '10월 청단', row: 4, col: 5 },
      { id: 39, month: 10, idxInMonth: 3, type: 'pi', variant: 1, points: 0, name: '10월 피1', row: 4, col: 6 },
      { id: 40, month: 10, idxInMonth: 4, type: 'pi', variant: 2, points: 0, name: '10월 피2', row: 4, col: 7 },
      { id: 41, month: 11, idxInMonth: 1, type: 'kwang', points: 20, name: '11월 봉황 광', row: 5, col: 0 },
      { id: 42, month: 11, idxInMonth: 2, type: 'pi', variant: 1, points: 0, name: '11월 오동쌍피(붉은언덕)', row: 5, col: 1 },
      { id: 43, month: 11, idxInMonth: 3, type: 'pi', variant: 2, points: 0, name: '11월 오동피1', row: 5, col: 2 },
      { id: 44, month: 11, idxInMonth: 4, type: 'pi', variant: 3, points: 0, name: '11월 오동피2', row: 5, col: 3 },
      { id: 45, month: 12, idxInMonth: 1, type: 'kwang', points: 20, name: '12월 비 광', row: 5, col: 4 },
      { id: 46, month: 12, idxInMonth: 2, type: 'yeol', points: 10, name: '12월 제비', row: 5, col: 5 },
      { id: 47, month: 12, idxInMonth: 3, type: 'tti', dan: 'bi', points: 5, name: '12월 비띠', row: 5, col: 6 },
      { id: 48, month: 12, idxInMonth: 4, type: 'pi', variant: 1, points: 0, name: '12월 비피', row: 5, col: 7 },
    ];

    const HWATU_TAG_TO_ID = new Map();
    HWATU_DECK_DATA.forEach((c) => {
      HWATU_TAG_TO_ID.set(`hwatu${c.month}_${c.idxInMonth}`, c.id);
    });

    function parseSingleSvgCardFile(svgText, fileName = '') {
      const idMatch = svgText.match(/\bid\s*=\s*["']hwatu(\d{1,2})_([1-4])["']/i);
      let cardId = null;

      if (idMatch) {
        const key = `hwatu${Number(idMatch[1])}_${Number(idMatch[2])}`;
        cardId = HWATU_TAG_TO_ID.get(key) || null;
      }

      if (!cardId && fileName) {
        const pairMatch = fileName.match(/(?:^|[^0-9])(1[0-2]|[1-9])[_-]([1-4])\.svg$/i);
        if (pairMatch) {
          const key = `hwatu${Number(pairMatch[1])}_${Number(pairMatch[2])}`;
          cardId = HWATU_TAG_TO_ID.get(key) || null;
        } else {
          const numMatch = fileName.match(/(?:^|[^0-9])([1-9]|[1-3][0-9]|4[0-8])\.svg$/i);
          if (numMatch) {
            cardId = Number(numMatch[1]);
          }
        }
      }

      if (!cardId) return null;

      const rawBytes = new TextEncoder().encode(svgText).length;
      const minifiedSvg = optimizeSvgLossless(svgText);
      const utf8Bytes = new TextEncoder().encode(minifiedSvg);
      const minBytes = utf8Bytes.length;

      let binary = '';
      for (let i = 0; i < utf8Bytes.length; i++) {
        binary += String.fromCharCode(utf8Bytes[i]);
      }
      const dataUrl = `data:image/svg+xml;base64,${btoa(binary)}`;
      return { cardId, dataUrl, rawBytes, minBytes };
    }

    function sliceExactHwatuCards(img) {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;

      const srcCanvas = document.createElement('canvas');
      srcCanvas.width = w;
      srcCanvas.height = h;
      const srcCtx = srcCanvas.getContext('2d');
      srcCtx.drawImage(img, 0, 0, w, h);

      const imgData = srcCtx.getImageData(0, 0, w, h).data;
      const approxCellW = w / SPRITE_COLS;
      const approxCellH = h / SPRITE_ROWS;

      const isRedBorderPixel = (x, y) => {
        const idx = (y * w + x) * 4;
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        return (r > 130 && r - g > 65 && r - b > 65);
      };

      const result = {};
      const cardCanvas = document.createElement('canvas');
      const cardCtx = cardCanvas.getContext('2d');

      HWATU_DECK_DATA.forEach((card) => {
        const cellLeft = Math.floor(card.col * approxCellW);
        const cellRight = Math.min(w - 1, Math.ceil((card.col + 1) * approxCellW) - 1);
        const cellTop = Math.floor(card.row * approxCellH);
        const cellBot = Math.min(h - 1, Math.ceil((card.row + 1) * approxCellH) - 1);

        const cellW = cellRight - cellLeft + 1;
        const cellH = cellBot - cellTop + 1;

        const scanYStart = cellTop + Math.floor(cellH * 0.22);
        const scanYEnd = cellTop + Math.floor(cellH * 0.78);
        const scanXStart = cellLeft + Math.floor(cellW * 0.22);
        const scanXEnd = cellLeft + Math.floor(cellW * 0.78);

        let x0 = cellLeft;
        for (let x = cellLeft; x < cellLeft + Math.floor(cellW * 0.35); x++) {
          let redHits = 0;
          for (let y = scanYStart; y <= scanYEnd; y++) {
            if (isRedBorderPixel(x, y)) redHits++;
          }
          if (redHits >= (scanYEnd - scanYStart + 1) * 0.55) { x0 = x; break; }
        }

        let x1 = cellRight;
        for (let x = cellRight; x > cellRight - Math.floor(cellW * 0.35); x--) {
          let redHits = 0;
          for (let y = scanYStart; y <= scanYEnd; y++) {
            if (isRedBorderPixel(x, y)) redHits++;
          }
          if (redHits >= (scanYEnd - scanYStart + 1) * 0.55) { x1 = x; break; }
        }

        let y0 = cellTop;
        for (let y = cellTop; y < cellTop + Math.floor(cellH * 0.35); y++) {
          let redHits = 0;
          for (let x = scanXStart; x <= scanXEnd; x++) {
            if (isRedBorderPixel(x, y)) redHits++;
          }
          if (redHits >= (scanXEnd - scanXStart + 1) * 0.55) { y0 = y; break; }
        }

        let y1 = cellBot;
        for (let y = cellBot; y > cellBot - Math.floor(cellH * 0.35); y--) {
          let redHits = 0;
          for (let x = scanXStart; x <= scanXEnd; x++) {
            if (isRedBorderPixel(x, y)) redHits++;
          }
          if (redHits >= (scanXEnd - scanXStart + 1) * 0.55) { y1 = y; break; }
        }

        const cw = Math.max(12, x1 - x0 + 1);
        const ch = Math.max(12, y1 - y0 + 1);

        const targetW = Math.min(180, cw);
        const targetH = Math.round((ch * targetW) / cw);
        cardCanvas.width = targetW;
        cardCanvas.height = targetH;

        cardCtx.clearRect(0, 0, targetW, targetH);
        cardCtx.drawImage(srcCanvas, x0, y0, cw, ch, 0, 0, targetW, targetH);
        result[card.id] = cardCanvas.toDataURL('image/jpeg', 0.92);
      });

      return result;
    }

    function renderFallbackSVG(card) {
      const kwangBadge = (x, y) => `
        <g transform="translate(${x},${y})">
          <circle cx="0" cy="0" r="10.5" fill="#e51c23" stroke="#ffeb3b" stroke-width="1.3"/>
          <text x="0" y="4" font-size="11.5" font-weight="900" fill="#ffeb3b" text-anchor="middle">光</text>
        </g>`;
      const ribbonSVG = (x, y, rot, color, label = '') => `
        <g transform="translate(${x},${y}) rotate(${rot})">
          <path d="M0,0 Q9,-2.5 18,0 L16,56 Q8,58.5 0,56 Z" fill="${color}" stroke="#111" stroke-width="1.5"/>
          ${label ? `<text x="9" y="25" font-size="10.5" font-weight="900" fill="#111" text-anchor="middle" writing-mode="tb" letter-spacing="1">${label}</text>` : ''}
        </g>`;
      const renderVineCluster = (xCoords, yStart, yEnd, step, mode) => {
        let out = '';
        xCoords.forEach((x, colIdx) => {
          out += `<path d="M${x},${yEnd} L${x},${yStart - 4}" stroke="#111" stroke-width="2.2" fill="none"/>`;
          let row = 0;
          for (let y = yStart; y <= yEnd - 6; y += step) {
            const cL = mode === 'hong_mixed' ? ((row + colIdx) % 2 === 0 ? '#e51c23' : '#111') : (mode === 'blue_wisteria' ? '#1e88e5' : '#111');
            const cR = mode === 'hong_mixed' ? ((row + colIdx + 1) % 2 === 0 ? '#e51c23' : '#111') : (mode === 'blue_wisteria' ? '#1e88e5' : '#111');
            out += `<ellipse cx="${x - 5.5}" cy="${y}" rx="4.4" ry="2.2" transform="rotate(-18 ${x - 5.5} ${y})" fill="${cL}"/>`;
            out += `<ellipse cx="${x + 5.5}" cy="${y + 2}" rx="4.4" ry="2.2" transform="rotate(18 ${x + 5.5} ${y + 2})" fill="${cR}"/>`;
            row++;
          }
        });
        return out;
      };

      let inner = '';
      switch (card.month) {
        case 1:
          inner = `<path d="M0,100 L0,50 Q22,18 42,50 Q62,22 80,50 L80,100 Z" fill="#111"/>
            <ellipse cx="22" cy="34" rx="2.5" ry="4" fill="#ffeb3b"/><ellipse cx="60" cy="36" rx="2.5" ry="4" fill="#ffeb3b"/>
            ${card.type === 'kwang' ? `<circle cx="62" cy="18" r="20" fill="#e51c23"/><ellipse cx="24" cy="58" rx="11" ry="15" fill="#fff" stroke="#111" stroke-width="1.8"/>${kwangBadge(65, 85)}` : ''}
            ${card.type === 'tti' ? ribbonSVG(18, 12, -8, '#e51c23', '홍단') : ''}`;
          break;
        case 2:
          inner = `<path d="M10,100 Q30,60 72,20 M20,50 Q48,38 68,14" stroke="#111" stroke-width="6.5" stroke-linecap="round" fill="none"/>
            <circle cx="24" cy="22" r="6" fill="#e51c23"/><circle cx="54" cy="24" r="6" fill="#e51c23"/><circle cx="66" cy="44" r="6" fill="#e51c23"/><circle cx="42" cy="74" r="6" fill="#e51c23"/>
            ${card.type === 'yeol' ? `<ellipse cx="36" cy="44" rx="10" ry="16" fill="#0097a7" stroke="#111" stroke-width="1.8"/>` : ''}
            ${card.type === 'tti' ? ribbonSVG(24, 18, -10, '#e51c23', '홍단') : ''}`;
          break;
        case 3:
          inner = `<path d="M52,100 L46,56 L18,22 M46,56 L70,22" stroke="#111" stroke-width="6.5" stroke-linecap="round" fill="none"/>
            <circle cx="24" cy="24" r="11" fill="#ff6b6b" stroke="#111"/><circle cx="62" cy="24" r="11" fill="#ff6b6b" stroke="#111"/><circle cx="42" cy="44" r="11" fill="#e51c23" stroke="#111"/>
            ${card.type === 'kwang' ? `<rect x="0" y="66" width="80" height="34" fill="#111"/><rect x="0" y="66" width="80" height="10" fill="#e51c23"/>${kwangBadge(20, 87)}` : ''}
            ${card.type === 'tti' ? ribbonSVG(24, 14, -8, '#e51c23', '홍단') : ''}`;
          break;
        case 4:
          inner = `${renderVineCluster([18, 40, 62], 18, 94, 7.5, 'black')}
            ${card.type === 'yeol' ? `<path d="M24,32 Q42,20 62,30 Q48,42 36,44 Z" fill="#fdd835" stroke="#111" stroke-width="1.6"/>` : ''}
            ${card.type === 'tti' ? ribbonSVG(24, 16, -12, '#e51c23', '') : ''}`;
          break;
        case 5:
          inner = `<path d="M0,92 L36,14 L44,16 L10,96 Z" fill="#111"/><path d="M74,100 L18,18 L26,15 L80,96 Z" fill="#111"/>
            <circle cx="40" cy="42" r="16" fill="#1e88e5" stroke="#111" stroke-width="1.5"/><circle cx="40" cy="42" r="6" fill="#ffeb3b"/>
            ${card.type === 'yeol' ? `<rect x="0" y="76" width="80" height="24" fill="#1e88e5"/><path d="M0,78 L66,64 L74,78 L0,92 Z" fill="#fdd835" stroke="#111" stroke-width="1.6"/>` : ''}
            ${card.type === 'tti' ? ribbonSVG(22, 14, -10, '#e51c23', '') : ''}`;
          break;
        case 6:
          inner = `<circle cx="48" cy="32" r="20" fill="#e51c23" stroke="#111" stroke-width="1.5"/><circle cx="24" cy="68" r="18" fill="#e51c23" stroke="#111" stroke-width="1.5"/>
            ${card.type === 'yeol' ? `<ellipse cx="56" cy="74" rx="12" ry="9" fill="#fdd835" stroke="#111" stroke-width="1.5"/>` : `<circle cx="58" cy="70" r="17" fill="#e51c23" stroke="#111" stroke-width="1.5"/>`}
            ${card.type === 'tti' ? ribbonSVG(24, 16, -8, '#1e88e5', '청단') : ''}`;
          break;
        case 7:
          inner = `${renderVineCluster([18, 40, 62], 18, card.type === 'yeol' ? 68 : 94, 7.5, 'hong_mixed')}
            ${card.type === 'yeol' ? `<ellipse cx="40" cy="76" rx="22" ry="13" fill="#fdd835" stroke="#111" stroke-width="1.8"/>` : ''}
            ${card.type === 'tti' ? ribbonSVG(24, 16, -12, '#e51c23', '') : ''}`;
          break;
        case 8:
          inner = `<rect x="0" y="0" width="80" height="66" fill="${card.type === 'kwang' ? '#e51c23' : '#ffffff'}"/>
            <path d="M0,100 L0,62 Q40,42 80,62 L80,100 Z" fill="#111"/>
            ${card.type === 'kwang' ? `<circle cx="42" cy="30" r="20" fill="#ffffff"/>${kwangBadge(18, 84)}` : ''}
            ${card.type === 'yeol' ? `<path d="M14,24 Q26,14 38,24 Z" fill="#fdd835" stroke="#111"/><path d="M36,34 Q48,24 62,34 Z" fill="#e51c23" stroke="#111"/>` : ''}`;
          break;
        case 9:
          inner = `<circle cx="48" cy="38" r="16" fill="#e51c23" stroke="#111" stroke-width="1.6"/><circle cx="48" cy="38" r="8" fill="#ffeb3b"/>
            <circle cx="26" cy="72" r="15" fill="#ffeb3b" stroke="#111" stroke-width="1.6"/><circle cx="26" cy="72" r="7" fill="#e51c23"/>
            ${card.type === 'yeol' ? `<ellipse cx="44" cy="70" rx="24" ry="13" fill="#e51c23" stroke="#111" stroke-width="2"/><text x="44" y="75" font-size="14" font-weight="900" fill="#111" text-anchor="middle">壽</text>` : ''}
            ${card.type === 'tti' ? ribbonSVG(24, 16, -8, '#1e88e5', '청단') : ''}`;
          break;
        case 10:
          inner = `<polygon points="22,4 27,16 40,13 31,23 38,35 25,30 22,41 19,30 6,35 13,23 4,13 17,16" fill="#e51c23" stroke="#111"/>
            <polygon points="58,10 63,22 76,19 67,29 74,41 61,36 58,47 55,36 42,41 49,29 40,19 53,22" fill="#111"/>
            <polygon points="24,58 29,70 42,67 33,77 40,89 27,84 24,95 21,84 8,89 15,77 6,67 19,70" fill="#fdd835" stroke="#111"/>
            ${card.type === 'yeol' ? `<rect x="26" y="44" width="24" height="34" rx="7" fill="#fdd835" stroke="#111" stroke-width="1.8"/>` : ''}
            ${card.type === 'tti' ? ribbonSVG(24, 16, -8, '#1e88e5', '청단') : ''}`;
          break;
        case 11:
          {
            const hasRed = (card.type === 'kwang') || (card.type === 'pi' && card.variant === 1);
            inner = `${hasRed ? `<path d="M0,100 L0,76 Q40,64 80,76 L80,100 Z" fill="#e51c23"/>` : ''}
              <path d="M10,50 Q26,30 40,42 Q54,30 70,50 Q54,64 40,58 Q26,64 10,50 Z" fill="#111"/>
              ${renderVineCluster([24, 40, 56], 58, 94, 7.5, 'blue_wisteria')}
              ${card.type === 'kwang' ? `<circle cx="32" cy="22" r="13" fill="#e51c23" stroke="#111" stroke-width="1.8"/>${kwangBadge(64, 85)}` : ''}`;
          }
          break;
        case 12:
          if (card.type === 'kwang') {
            inner = `<path d="M26,42 Q45,25 64,42 Z" fill="#1e88e5" stroke="#111"/><path d="M33,46 L51,46 L55,82 L31,82 Z" fill="#e51c23" stroke="#111"/>
              <ellipse cx="16" cy="88" rx="9" ry="6" fill="#fdd835" stroke="#111"/>${kwangBadge(17, 17)}`;
          } else if (card.type === 'yeol') {
            inner = `<path d="M0,0 L36,0 Q28,32 0,44 Z" fill="#111"/><path d="M44,0 L80,0 L80,44 Q52,32 44,0 Z" fill="#111"/>
              <path d="M18,56 L56,41 L62,52 L24,69 Z" fill="#e51c23" stroke="#111"/><path d="M34,54 L54,66 L42,72 Z" fill="#fdd835" stroke="#111"/>`;
          } else if (card.type === 'tti') {
            inner = `<path d="M0,0 L34,0 Q26,30 0,42 Z" fill="#111"/><path d="M46,0 L80,0 L80,42 Q54,30 46,0 Z" fill="#111"/>${ribbonSVG(29, 20, -6, '#e51c23', '')}`;
          } else {
            inner = `<rect x="6" y="6" width="13" height="88" fill="#e51c23" stroke="#111"/><path d="M19,54 Q46,46 74,64 L74,76 Q46,58 19,66 Z" fill="#e51c23" stroke="#111"/>`;
          }
          break;
      }
      return `<svg viewBox="0 0 80 100" width="100%" height="100%" preserveAspectRatio="none">${inner}</svg>`;
    }

    function createCardElement(card, isMini = false) {
      const monthChar = String.fromCharCode(96 + card.month); // 👈 추가 (1월->'a', 12월->'l')
      const imgSrc = (croppedCardMap && croppedCardMap[card.id]) || `Hwatu_svg/${monthChar}${card.idxInMonth}.svg`; // 👈 추가
      const el = document.createElement('div');
      el.className = `hwatu-card${isMini ? ' mini' : ''} sprite-mode`; // 👈 수정
      el.dataset.id = card.id;
      el.dataset.month = card.month;
      el.title = `${card.name} (${card.points}점)`;

      el.innerHTML = `<span class="card-month-badge">${card.month}월</span><img class="card-cropped-img" src="${imgSrc}" alt="${card.name}" />`; // 👈 수정
      const img = el.querySelector('img'); // 👈 추가
      img.onerror = () => { // 👈 추가 (파일이 없으면 기본 그림 표시)
        el.classList.remove('sprite-mode'); // 👈 추가
        img.outerHTML = renderFallbackSVG(card); // 👈 추가
      }; // 👈 추가
      return el;
    }
