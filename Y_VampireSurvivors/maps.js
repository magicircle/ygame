const MAP_PRESETS = {
  grayGrid: { name: '회색 격자 평원', tag: '기본 전장', desc: '기존에 사용하던 회색 격자 무늬 전장입니다.' },
  sandDesert: { name: '모래 사막', tag: '전장 #2', desc: '황금빛 모래 위에 돌멩이와 자갈이 주기적으로 흩어진 사막 전장입니다.' },
  stonePaver: { name: '화강암 보도블록', tag: '신규 전장', desc: '굵은 돌 입자와 입체적인 줄눈이 엇갈려 맞물린 대형 화강석 보도블록 광장입니다.' }
};
let selectedMapKey = 'grayGrid';

let stonePaverPattern = null;
function getStonePaverPattern(ctx) {
  if (stonePaverPattern) return stonePaverPattern;

  const bw = 136;
  const bh = 136;
  const off = document.createElement('canvas');
  off.width = bw * 2;
  off.height = bh * 2;
  const octx = off.getContext('2d');

  // 1. 기본 회색 베이스
  octx.fillStyle = '#9ea3a8';
  octx.fillRect(0, 0, off.width, off.height);

  // 2. 화강암 돌 입자 질감
  const imgData = octx.getImageData(0, 0, off.width, off.height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = Math.random();
    if (r < 0.22) {
      data[i] = 45; data[i + 1] = 48; data[i + 2] = 52; data[i + 3] = 55;
    } else if (r < 0.42) {
      data[i] = 235; data[i + 1] = 238; data[i + 2] = 242; data[i + 3] = 48;
    }
  }
  octx.putImageData(imgData, 0, 0);

  // 3. 엇갈린 보도블록 2x2 세트 미리 그리기 (짝수열 0, 홀수열 절반 오프셋)
  for (let col = 0; col < 2; col++) {
    const yOffset = (col === 1) ? bh * 0.5 : 0;
    const sx = col * bw;
    for (let row = -1; row < 3; row++) {
      const sy = row * bh + yOffset;

      const shade = ((col + row) % 2 === 0) ? 6 : -6;
      octx.fillStyle = shade > 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
      octx.fillRect(sx + 2, sy + 2, bw - 4, bh - 4);

      // 상단/좌측 하이라이트
      octx.strokeStyle = 'rgba(240, 244, 248, 0.45)';
      octx.lineWidth = 2;
      octx.beginPath();
      octx.moveTo(sx + 2, sy + bh - 2);
      octx.lineTo(sx + 2, sy + 2);
      octx.lineTo(sx + bw - 2, sy + 2);
      octx.stroke();

      // 하단/우측 그림자
      octx.strokeStyle = 'rgba(42, 46, 52, 0.72)';
      octx.lineWidth = 2.5;
      octx.beginPath();
      octx.moveTo(sx + bw - 1.5, sy + 1.5);
      octx.lineTo(sx + bw - 1.5, sy + bh - 1.5);
      octx.lineTo(sx + 1.5, sy + bh - 1.5);
      octx.stroke();

      // 외곽 줄눈
      octx.strokeStyle = '#2d3136';
      octx.lineWidth = 2;
      octx.strokeRect(sx, sy, bw, bh);
    }
  }

  stonePaverPattern = ctx.createPattern(off, 'repeat');
  return stonePaverPattern;
}

function drawMapSurface(targetCtx, width, height, camX, camY, mapKey, zoom = 1) {
  targetCtx.save();
  targetCtx.scale(zoom, zoom);
  const vWidth = width / zoom;
  const vHeight = height / zoom;

  if (mapKey === 'stonePaver') {
    const pat = getStonePaverPattern(targetCtx);
    const tileW = 272;
    const left = camX - vWidth / 2;
    const top = camY - vHeight / 2;
    const offX = ((left % tileW) + tileW) % tileW;
    const offY = ((top % tileW) + tileW) % tileW;

    targetCtx.save();
    targetCtx.translate(-offX, -offY);
    targetCtx.fillStyle = pat || '#9ea3a8';
    targetCtx.fillRect(0, 0, vWidth + tileW, vHeight + tileW);
    targetCtx.restore();
  } else if (mapKey === 'sandDesert') {
    targetCtx.fillStyle = '#d4a359';
    targetCtx.fillRect(0, 0, vWidth, vHeight);

    const duneStep = 180;
    const dStartX = Math.floor((camX - vWidth / 2) / duneStep) * duneStep;
    const dStartY = Math.floor((camY - vHeight / 2) / duneStep) * duneStep;
    targetCtx.fillStyle = 'rgba(168, 112, 46, 0.16)';
    for (let wx = dStartX; wx < camX + vWidth / 2 + duneStep; wx += duneStep) {
      for (let wy = dStartY; wy < camY + vHeight / 2 + duneStep; wy += duneStep) {
        const sx = wx - (camX - vWidth / 2);
        const sy = wy - (camY - vHeight / 2);
        targetCtx.beginPath();
        targetCtx.ellipse(sx + 60, sy + 50, 75, 26, 0.25, 0, Math.PI * 2);
        targetCtx.fill();
      }
    }

    const tile = 160;
    const left = camX - vWidth / 2, top = camY - vHeight / 2;
    const cStart = Math.floor(left / tile) - 1, cEnd = Math.floor((left + vWidth) / tile) + 1;
    const rStart = Math.floor(top / tile) - 1, rEnd = Math.floor((top + vHeight) / tile) + 1;

    for (let col = cStart; col <= cEnd; col++) {
      for (let row = rStart; row <= rEnd; row++) {
        const hash = Math.abs(Math.sin(col * 127.1 + row * 311.7) * 43758.5453);
        const sx = col * tile + (hash % 1) * tile - left;
        const sy = row * tile + ((hash * 7.13) % 1) * tile - top;

        targetCtx.fillStyle = 'rgba(92, 62, 30, 0.32)';
        targetCtx.beginPath();
        targetCtx.ellipse(sx + 2, sy + 3, 9, 6, 0.3, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = '#8b7968';
        targetCtx.beginPath();
        targetCtx.ellipse(sx, sy, 9, 6, 0.3, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = '#68584a';
        targetCtx.beginPath();
        targetCtx.arc(sx + 17, sy - 9, 3, 0, Math.PI * 2);
        targetCtx.arc(sx - 13, sy + 11, 2.4, 0, Math.PI * 2);
        targetCtx.fill();
      }
    }
  } else {
    targetCtx.fillStyle = '#777777';
    targetCtx.fillRect(0, 0, vWidth, vHeight);
    const gridSize = 90;
    const startX = Math.floor((camX - vWidth / 2) / gridSize) * gridSize;
    const startY = Math.floor((camY - vHeight / 2) / gridSize) * gridSize;
    targetCtx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    targetCtx.lineWidth = 1;
    targetCtx.beginPath();
    for (let wx = startX; wx < camX + vWidth / 2 + gridSize; wx += gridSize) {
      const sx = wx - (camX - vWidth / 2);
      targetCtx.moveTo(sx, 0); targetCtx.lineTo(sx, vHeight);
    }
    for (let wy = startY; wy < camY + vHeight / 2 + gridSize; wy += gridSize) {
      const sy = wy - (camY - vHeight / 2);
      targetCtx.moveTo(0, sy); targetCtx.lineTo(vWidth, sy);
    }
    targetCtx.stroke();
  }
  targetCtx.restore();
}

function updateMapPreview() {
  const pCanvas = $('mapPreviewCanvas');
  const nameEl = $('selectedMapName');
  if (!pCanvas || !nameEl) return;
  drawMapSurface(pCanvas.getContext('2d'), pCanvas.width, pCanvas.height, 45, 45, selectedMapKey);
  nameEl.textContent = MAP_PRESETS[selectedMapKey].name;
}

function renderMapSelectCards() {
  const container = $('mapCardsContainer');
  container.innerHTML = '';
  Object.entries(MAP_PRESETS).forEach(([key, preset]) => {
    const card = document.createElement('div');
    card.className = `hero-card ${key === selectedMapKey ? 'selected' : ''}`;
    card.innerHTML = `
      <span class="card-tag">${preset.tag}</span>
      <canvas class="map-card-canvas" width="190" height="90"></canvas>
      <div class="card-title">${preset.name}</div>
      <div class="card-desc">${preset.desc}</div>
    `;
    const c = card.querySelector('canvas');
    drawMapSurface(c.getContext('2d'), c.width, c.height, 60, 60, key);
    card.onclick = () => {
      selectedMapKey = key;
      renderMapSelectCards();
      updateMapPreview();
    };
    container.appendChild(card);
  });
}
