const HERO_PRESETS = {
  human: {
    rank: '1등급 · 1.0배', name: '사람', scale: 1.0, maxHp: 130, speed: 245, damageMult: 1.0, critChance: 0.15, dashCooldown: 1.8, auraColor: null,
    weapons: { sword: 1, rifle: 1, lightning: 0, boomerang: 0, drone: 0, orb: 0, missile: 0, blackhole: 0, hammer: 0, orbital: 0 }
  },
  neo: {
    rank: '2등급 · 1.5배', name: '네오', scale: 1.02, maxHp: 195, speed: 245, damageMult: 1.5, critChance: 0.35, dashCooldown: 1.1, auraColor: '#22c55e',
    weapons: { sword: 1, rifle: 1, lightning: 0, boomerang: 0, drone: 0, orb: 0, missile: 0, blackhole: 0, hammer: 0, orbital: 0 }
  },
  batman: {
    rank: '3등급 · 2.0배', name: '배트맨', scale: 1.06, maxHp: 260, speed: 245, damageMult: 2.0, critChance: 0.50, dashCooldown: 0.95, auraColor: '#facc15',
    weapons: { sword: 1, rifle: 1, lightning: 0, boomerang: 0, drone: 0, orb: 0, missile: 0, blackhole: 0, hammer: 0, orbital: 0 }
  },
  hulk: {
    rank: '4등급 · 3.0배', name: '헐크', scale: 1.38, maxHp: 390, speed: 245, damageMult: 3.0, critChance: 0.65, dashCooldown: 0.85, auraColor: '#4ade80',
    weapons: { sword: 1, rifle: 1, lightning: 0, boomerang: 0, drone: 0, orb: 0, missile: 0, blackhole: 0, hammer: 0, orbital: 0 }
  },
  superman: {
    rank: '5등급 · 5.0배', name: '수퍼맨', scale: 1.12, maxHp: 650, speed: 245, damageMult: 5.0, critChance: 0.90, dashCooldown: 0.5, auraColor: '#38bdf8',
    weapons: { sword: 1, rifle: 1, lightning: 0, boomerang: 0, drone: 0, orb: 0, missile: 0, blackhole: 0, hammer: 0, orbital: 0 }
  }
};

function renderHeroSelectCards() {
  const selectedKey = ui.heroSelect.value || 'human';
  ui.heroCardsContainer.innerHTML = '';
  Object.entries(HERO_PRESETS).forEach(([key, preset]) => {
    const card = document.createElement('div');
    card.className = `hero-card ${key === selectedKey ? 'selected' : ''}`;
    card.dataset.hero = key;
    card.innerHTML = `
      <span class="card-tag">${preset.rank}</span>
      <canvas class="hero-preview-canvas" width="84" height="84"></canvas>
      <div class="card-title">${preset.name}</div>
      <div class="hero-stat-list">
        ❤️ 체력: <b>${preset.maxHp}</b> (${preset.damageMult}배)<br>
        ⚔️ 공격력 배율: <b>${preset.damageMult}x</b><br>
        💥 치명타 / 대시: <b>${Math.round(preset.critChance * 100)}%</b> / <b>${preset.dashCooldown}초</b>
      </div>
    `;

    card.onclick = () => {
      ui.heroSelect.value = key;
      syncHeroCardSelection(key);
      applyHeroPreset(key, false);
    };
    ui.heroCardsContainer.appendChild(card);
    const pCanvas = card.querySelector('canvas');
    const pCtx = pCanvas.getContext('2d');
    const previewScale = key === 'hulk' ? 1.15 : (key === 'superman' ? 1.08 : 1.05);
    drawHunterOn(pCtx, 42, 54, 1, 0, 0, key, previewScale, false, 1, 1, 0, false);
  });
}

function syncHeroCardSelection(selectedKey) {
  ui.heroCardsContainer.querySelectorAll('.hero-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.hero === selectedKey);
  });
}

const heroSheetImg = new Image();
let heroSheetReady = false;
heroSheetImg.onload = () => {
  heroSheetReady = true;
  if (gameState === 'START') renderHeroSelectCards();
};
heroSheetImg.src = 'character_maleAdventurer.svg';

function drawHunterOn(tCtx, x, y, facing, walkCycle, swingTimer, heroKey = 'human', scale = 1.0, isGhost = false, squashX = 1.0, squashY = 1.0, tilt = 0, isActivePlayer = true) {
  tCtx.save();
  tCtx.translate(x, y);
  if (isGhost) tCtx.globalAlpha = 0.32;

  if (isActivePlayer && player.shieldTimer > 0 && !isGhost) {
    tCtx.save();
    tCtx.globalAlpha = player.shieldTimer < 0.8 ? (Math.sin(performance.now() * 0.03) > 0 ? 0.9 : 0.25) : 0.85;
    tCtx.strokeStyle = '#7dd3fc'; tCtx.lineWidth = 2.5; tCtx.setLineDash([8, 5]); tCtx.lineDashOffset = -(performance.now() * 0.04);
    tCtx.beginPath(); tCtx.arc(0, -4 * scale, 26 * scale, 0, Math.PI * 2); tCtx.stroke();
    tCtx.setLineDash([]);
    tCtx.font = `${Math.round(16 * scale)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.fillText('🛡️', 0, -38 * scale);
    tCtx.restore();
  }

  if (isActivePlayer && player.blueBurnTimer > 0 && !isGhost) {
    tCtx.save();
    const fPulse = 1 + Math.sin(performance.now() * 0.025) * 0.12;
    tCtx.scale(fPulse, fPulse);
    tCtx.fillStyle = 'rgba(14, 165, 233, 0.24)';
    tCtx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
    tCtx.lineWidth = 2.5;
    tCtx.beginPath(); tCtx.arc(0, -4 * scale, 24 * scale, 0, Math.PI * 2); tCtx.fill(); tCtx.stroke();
    tCtx.restore();
  }
  tCtx.scale(facing * scale * squashX, scale * squashY);

  tCtx.rotate(tilt);
  const bob = Math.abs(Math.sin(walkCycle)) * 2;
  if (heroKey === 'human' && heroSheetReady) {
    let col = 0, row = 0;
    if (isActivePlayer) {
      if (isGhost || player.dashTimer > 0) { col = 1; row = 2; }
      else if (player.hurtTimer > 0) { col = 8; row = 1; }
      else if (swingTimer > 0) { col = 0; row = 3; }
      else if (player.isMoving) { col = Math.floor(walkCycle * 0.9) % 8; row = 4; }
    }
    const cellW = (heroSheetImg.naturalWidth || 864) / 9, cellH = (heroSheetImg.naturalHeight || 640) / 5;
    const drawH = 56, drawW = drawH * (cellW / cellH);
    tCtx.drawImage(heroSheetImg, col * cellW, row * cellH, cellW, cellH, -drawW / 2, -37 - bob, drawW, drawH);
    if (swingTimer > 0 && !isGhost) {
      tCtx.save();
      tCtx.translate(10, -2 - bob);
      tCtx.rotate(-1.1 + (1 - swingTimer / 0.22) * 2.5);
      drawPolyOn(tCtx, [[4, -2], [player.weapons?.sword?.evolved ? 34 : 26, 0], [4, 2]], player.weapons?.sword?.evolved ? '#f0abfc' : '#7dd3fc');
      tCtx.restore();
    }
    tCtx.restore();
    return;
  }
  const heroStyles = {
    human: { cape: '#2563eb', body: '#3DBF7B', leg: '#EEA160', head: '#FFD7B1', visor: '#38bdf8', blade: '#38bdf8' },
    neo: { cape: '#090d16', body: '#111827', leg: '#030712', head: '#fde68a', visor: '#10b981', blade: '#22c55e' },
    batman: { cape: '#0f172a', body: '#334155', leg: '#1e293b', head: '#1e293b', visor: '#f8fafc', blade: '#facc15' },
    hulk: { cape: null, body: '#22c55e', leg: '#7e22ce', head: '#16a34a', visor: '#fef08a', blade: '#4ade80' },
    superman: { cape: '#dc2626', body: '#2563eb', leg: '#1d4ed8', head: '#fed7aa', visor: '#ef4444', blade: '#ef4444' }
  };
  const st = heroStyles[heroKey] || heroStyles.human;
  const bodyColor = (isActivePlayer && player.hurtTimer > 0 && !isGhost) ? '#fca5a5' : st.body;
  const legSwing = Math.sin(walkCycle) * 7, torsoW = heroKey === 'hulk' ? 18 : 14;
  if (st.cape && heroKey !== 'human') drawPolyOn(tCtx, [[-4, -6 - bob], [-20 - Math.sin(walkCycle * 0.8) * 4, 13 - bob], [-5, 14 - bob]], st.cape);
  tCtx.strokeStyle = st.leg; tCtx.lineWidth = heroKey === 'hulk' ? 7 : 5; tCtx.lineCap = 'round';
  tCtx.beginPath(); tCtx.moveTo(-2, 6 - bob); tCtx.lineTo(-2 - legSwing, 17); tCtx.moveTo(2, 6 - bob); tCtx.lineTo(2 + legSwing, 17); tCtx.stroke();
  tCtx.fillStyle = bodyColor; tCtx.beginPath(); tCtx.roundRect(-torsoW / 2, -8 - bob, torsoW, 16, 4); tCtx.fill();
  if (heroKey === 'batman') { tCtx.fillStyle = '#facc15'; tCtx.fillRect(-torsoW / 2, 4 - bob, torsoW, 3); }
  else if (heroKey === 'superman') {
    drawPolyOn(tCtx, [[2, -5 - bob], [6, -2 - bob], [2, 1 - bob], [-2, -2 - bob]], '#facc15');
    tCtx.fillStyle = '#dc2626'; tCtx.fillRect(-torsoW / 2, 5 - bob, torsoW, 3);
  }
  tCtx.fillStyle = st.head; tCtx.beginPath(); tCtx.arc(0, -15 - bob, 8, 0, Math.PI * 2); tCtx.fill();
  if (heroKey === 'batman') {
    drawPolyOn(tCtx, [[-5, -20 - bob], [-4, -27 - bob], [-1, -21 - bob]], st.head);
    drawPolyOn(tCtx, [[1, -21 - bob], [4, -27 - bob], [5, -20 - bob]], st.head);
  }
  tCtx.fillStyle = heroKey === 'neo' ? '#000' : st.visor;
  tCtx.fillRect(heroKey === 'neo' ? 0 : 1, -18 - bob, heroKey === 'neo' ? 8 : 7, heroKey === 'neo' ? 4 : 3.5);
  tCtx.save();
  tCtx.translate(2, -2 - bob);
  tCtx.rotate(swingTimer > 0 ? (-1.2 + (1 - swingTimer / 0.22) * 2.6) : (-0.3 + Math.sin(walkCycle) * 0.15));
  if (heroKey === 'hulk' || heroKey === 'superman') {
    tCtx.fillStyle = heroKey === 'hulk' ? '#16a34a' : '#fed7aa';
    tCtx.beginPath(); tCtx.arc(10, 0, heroKey === 'hulk' ? 7 : 5, 0, Math.PI * 2); tCtx.fill();
  } else {
    const isSwordEvo = isActivePlayer && player.weapons?.sword?.evolved;
    tCtx.fillStyle = '#475569'; tCtx.fillRect(0, -2, 8, 4);
    drawPolyOn(tCtx, [[8, -2.5], [isSwordEvo ? 34 : 28, 0], [8, 2.5]], isSwordEvo ? '#f0abfc' : st.blade);
  }
  tCtx.restore();
  tCtx.restore();
}
