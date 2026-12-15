    
    const MAX_ITEM_LEVEL = 5;

    const WEAPON_META = {
      sword: { icon: '⚔️', name: '아크 블레이드', evoIcon: '🌌', evoName: '갤럭시 슬래셔', synergyPassive: 'powerCore', desc: '전방에 날카로운 초승달 검기를 베어내 다수의 적을 처치합니다.', evoDesc: '[초월 진화] 전후방 쌍검 초승달 참격과 관통하는 검기 파동을 날립니다!' },
      rifle: { icon: '🔫', name: '펄스 라이플', evoIcon: '☄️', evoName: '레일건 캐논', synergyPassive: 'accelThruster', desc: '가장 가까운 적에게 고속 에너지탄을 연사합니다.', evoDesc: '[초월 진화] 적을 무한 관통하는 초고속 플라즈마 레일건을 난사합니다!' },
      lightning: { icon: '⚡', name: '체인 라이트닝', evoIcon: '⛈️', evoName: '토르의 심판', synergyPassive: 'arcCapacitor', desc: '적에게 번개를 내려치고 주변 적들에게 연쇄 감전시킵니다.', evoDesc: '[초월 진화] 다중 낙뢰와 함께 착탄 지점에 광역 전자기 폭발을 일으킵니다!' },
      boomerang: { icon: '🪃', name: '에너지 부메랑', evoIcon: '💠', evoName: '팬텀 글레이브', synergyPassive: 'areaCore', desc: '캐릭터 주위를 선회하다 주변 적을 연쇄 타격(Lv.1 1개·2타 ~ Lv.5 4개·12타)한 뒤 복귀합니다.', evoDesc: '[초월 진화] 팬텀 글레이브 4기가 초고속으로 날아가 각 4회씩 총 16타를 연쇄 저격합니다!' },
      drone: { icon: '🛸', name: '자율 공격 드론', evoIcon: '🛰️', evoName: '오메가 배틀쉽', synergyPassive: 'magnetModule', desc: '주인공 주위를 선회하며 주변 적에게 레이저를 발사합니다.', evoDesc: '[초월 진화] 6기 편대 전투 위성이 초고속 양자 빔으로 주변을 초토화합니다!' },
      // ▼ 여기부터 추가 ▼
      orb: { icon: '🪐', name: '궤도 플라즈마 구체', evoIcon: '☀️', evoName: '태양계 폭풍', synergyPassive: 'areaCore', desc: '플레이어 주위를 회전하며 닿는 적을 밀쳐내는 에너지 구체를 생성합니다.', evoDesc: '[초월 진화] 6개의 거대한 항성 구체가 초고속 회전하며 적을 불태우고 강하게 튕겨냅니다!' },
      missile: { icon: '🚀', name: '호밍 미사일 포드', evoIcon: '🛰️', evoName: '이지스 전탄 발사', synergyPassive: 'accelThruster', desc: '화면 외곽의 먼 적을 우선으로 추적해 광역 폭발 피해를 입히는 유도탄을 발사합니다.', evoDesc: '[초월 진화] 10발의 고폭 유도 미사일이 화면 전역의 적을 초고속 추적·초토화합니다!' },
      blackhole: { icon: '🌀', name: '중력 블랙홀 포탄', evoIcon: '🕳️', evoName: '슈퍼노바 특이점', synergyPassive: 'magnetModule', desc: '적진에 중력탄을 발사해 주변 적들을 소용돌이 중심으로 끌어당긴 뒤 폭발합니다.', evoDesc: '[초월 진화] 거대한 쌍둥이 특이점이 적들을 강력하게 빨아들이며 지속 분쇄 후 초신성 대폭발을 일으킵니다!' },
      hammer: { icon: '🔨', name: '토르의 망치', evoIcon: '⚡', evoName: '묄니르 스톰', synergyPassive: 'powerCore', desc: '적에게 망치를 던져 거대하게 커지며 360도 회전 강타로 주변 적을 타격합니다. (레벨별 최대 3/6/9/12/15마리)', evoDesc: '[초월 진화] 거대한 묄니르가 초고속으로 날아가 360도 뇌전 폭풍을 일으키며 최대 15마리를 동시에 휩쓸어버립니다!' },
      orbital: { icon: '🛰️', name: '오비탈 빔', evoIcon: '⚡', evoName: '오비탈 라이트닝', synergyPassive: 'arcCapacitor', desc: '위성 전자기 빔이 영웅에게 직격해 지면으로 방전되며 반경(150~250) 내 적에게 총 데미지를 균등 분배합니다.', evoDesc: '[초월 진화] 거대 위성 전자기 빔이 폭격해 반경 300 내 모든 적에게 막대한 전하 스파크 데미지를 균등 분배합니다!' }

    };

    const PASSIVE_META = {
      powerCore: { icon: '💎', name: '고출력 코어', synergyWeapon: 'sword', desc: '모든 무기의 기본 공격력이 레벨당 +16% 증가합니다.' },
      accelThruster: { icon: '👟', name: '가속 스러스터', synergyWeapon: 'rifle', desc: '이동 속도가 레벨당 +10%, 투사체 속도가 +12% 증가합니다.' },
      arcCapacitor: { icon: '🔋', name: '초전도 축전기', synergyWeapon: 'lightning', desc: '모든 무기의 재사용 대기시간(쿨타임)이 레벨당 7% 감소합니다.' },
      areaCore: { icon: '🔮', name: '광역 증폭 코어', synergyWeapon: 'boomerang', desc: '검기, 부메랑, 전격 등 모든 공격 범위와 크기가 레벨당 +14% 넓어집니다.' },
      magnetModule: { icon: '🧲', name: '중력 자석 모듈', synergyWeapon: 'drone', desc: '아이템 획득 반경이 +30%, 경험치 획득 효율이 +12% 증가합니다.' }
    };
    const BONUS_CARDS = [
      { id: 'heal_pack', icon: '❤️‍🩹', title: '긴급 나노 수복', tag: '즉시 회복', desc: '체력을 최대 체력의 60%만큼 즉시 회복하고 최대 체력이 +30 증가합니다.', apply: () => { player.maxHp += 30; player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.6); } },
      { id: 'overclock_core', icon: '🔥', title: '리미트 브레이크', tag: '한계 돌파', desc: '전체 공격력이 +20% 증폭되고 치명타 확률이 +8% 상승합니다.', apply: () => { player.damageMult *= 1.2; player.critChance = Math.min(0.95, player.critChance + 0.08); } }
    ];

    let selectedDeck = ['hammer', 'missile', 'boomerang', 'drone', 'rifle'];


    function renderWeaponDeckSelector() {
      const grid = $('loadoutGrid');
      const countEl = $('loadoutCount');
      const startBtn = $('startBtn');
      if (!grid) return;

      grid.innerHTML = '';
      const isFull = selectedDeck.length >= 5;

      Object.entries(WEAPON_META).forEach(([wKey, meta]) => {
        const idx = selectedDeck.indexOf(wKey);
        const isPicked = idx !== -1;
        const isStarter = isPicked && idx < 2;

        const item = document.createElement('div');
        item.className = `loadout-item${isPicked ? ' picked' : ''}${isStarter ? ' starter' : ''}${!isPicked && isFull ? ' disabled' : ''}`;
        item.title = `${meta.name}: ${meta.desc}`;

        let badgeHtml = '';
        if (isStarter) badgeHtml = `<span class="loadout-badge">초기장착</span>`;
        else if (isPicked) badgeHtml = `<span class="loadout-badge">덱 #${idx + 1}</span>`;

        item.innerHTML = `
          ${badgeHtml}
          <span style="font-size:1.5rem;">${meta.icon}</span>
          <strong style="font-size:0.78rem;color:#f8fafc;">${meta.name}</strong>
          <span style="font-size:0.68rem;color:#94a3b8;">진화: ${PASSIVE_META[meta.synergyPassive].icon}</span>
        `;

        item.onclick = () => {
          if (isPicked) {
            selectedDeck.splice(idx, 1);
          } else if (selectedDeck.length < 5) {
            selectedDeck.push(wKey);
          }
          renderWeaponDeckSelector();
        };
        grid.appendChild(item);
      });

      const cnt = selectedDeck.length;
      countEl.textContent = `${cnt} / 5 선택${cnt === 5 ? ' 완료' : ' 중'}`;
      countEl.className = `loadout-count${cnt === 5 ? ' ready' : ''}`;
      if (startBtn) startBtn.disabled = cnt !== 5;
    }


    // 현재 필드에 깔린 블랙홀 + 날아가는 블랙홀 포탄 + 날아가는 망치의 목표 좌표 수집
    function getActiveAoeZones() {
      return [
        ...blackholes.map(bh => ({ x: bh.x, y: bh.y, r: bh.pullRadius })),
        ...bullets.filter(b => b.kind === 'blackholeOrb' || b.kind === 'thrownHammer')
          .map(b => ({ x: b.destX ?? b.x, y: b.destY ?? b.y, r: b.pullRadius || b.aoeRadius }))
      ];
    }

    function fireSword() {
      const w = player.weapons.sword, stats = getStats(), isEvo = w.evolved;
      const radius = (isEvo ? 180 : (82 + w.level * 18)) * stats.areaMult;
      const arcAngle = isEvo ? Math.PI * 2 : Math.PI * 0.86;
      const baseDmg = isEvo ? 95 : (34 + w.level * 16);
      w.sweepDir = -(w.sweepDir || 1);

      Object.assign(player, { attackSwing: 0.22, squashX: 1.15, squashY: 0.88 });
      playSFX('sword');
      const heroSlashMap = { neo: '34, 197, 94', batman: '250, 204, 21', hulk: '74, 222, 128', superman: '239, 68, 68' };
      const slashColor = isEvo ? '232, 121, 249' : (heroSlashMap[player.hero] || '56, 189, 248');
      slashEffects.push({ angle: player.aimAngle, arc: arcAngle, radius, colorRgb: slashColor, isEvo, sweepDir: w.sweepDir, life: 0.22, maxLife: 0.22 });
      if (isEvo) {
        const waveSpeed = 620 * stats.projSpeedMult;
        bullets.push({
          kind: 'galaxyWave', color: '#f0abfc',
          x: player.x + Math.cos(player.aimAngle) * 20, y: player.y + Math.sin(player.aimAngle) * 20,
          vx: Math.cos(player.aimAngle) * waveSpeed, vy: Math.sin(player.aimAngle) * waveSpeed,
          radius: 30 * stats.areaMult, damage: 75, pierce: 99, hitSet: new Set(), life: 400 / 620
        });
      }
      screenShake = Math.min(8, screenShake + (isEvo ? 3.5 : 1.5));
      for (const e of enemies) {
        const dx = e.x - player.x, dy = e.y - player.y, dist = Math.hypot(dx, dy);
        if (dist <= radius + e.radius) {
          let hit = isEvo;
          if (!hit) {
            let diff = Math.atan2(dy, dx) - player.aimAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) <= arcAngle / 2 + 0.25) hit = true;
          }
          if (hit) {
            const { val, isCrit } = calcDamage(baseDmg);
            e.hp -= val; e.hitFlash = 0.1; e.squash = 0.25;
            const knockForce = e.isBoss ? 6 : (isEvo ? 48 : 28);
            if (dist > 0) { e.x += (dx / dist) * knockForce; e.y += (dy / dist) * knockForce; }
            spawnFloatingText(e.x, e.y, isCrit ? `⚔️${val}!` : val, isCrit ? '#facc15' : `rgb(${slashColor})`, isCrit);
            spawnParticles(e.x, e.y, `rgb(${slashColor})`, 5);
          }
        }
      }
    }
    function fireRifle() {
      const w = player.weapons.rifle, stats = getStats(), isEvo = w.evolved;
      const maxRange = isEvo ? 800 : 400;
      const target = getNearestEnemy(player.x, player.y, null, maxRange);
      if (!target) return;
      const count = isEvo ? 3 : (1 + Math.floor(w.level / 2));
      const pierce = isEvo ? 99 : (1 + Math.floor(w.level / 3));
      const baseDmg = isEvo ? 58 : (20 + w.level * 10);
      const baseAngle = Math.atan2(target.y - player.y, target.x - player.x);
      const spread = isEvo ? 0.08 : 0.11;
      const heroBulletMap = { neo: '#4ade80', batman: '#facc15', superman: '#ef4444' };
      const bulletColor = isEvo ? '#22d3ee' : (heroBulletMap[player.hero] || '#38bdf8');
      const baseSpeed = isEvo ? 980 : 650;
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (i - (count - 1) / 2) * spread;
        bullets.push({
          kind: isEvo ? 'railgun' : 'rifle', color: bulletColor,
          x: player.x + Math.cos(angle) * 18, y: player.y + Math.sin(angle) * 18,
          vx: Math.cos(angle) * baseSpeed * stats.projSpeedMult, vy: Math.sin(angle) * baseSpeed * stats.projSpeedMult,
          radius: isEvo ? 8 : 5, damage: baseDmg, pierce, hitSet: new Set(), life: maxRange / baseSpeed
        });
      }
    }

    function fireLightning() {
      const w = player.weapons.lightning, stats = getStats(), isEvo = w.evolved;
      const strikeRange = (isEvo ? 520 : 380) * stats.areaMult; // 👈 첫 낙뢰 최대 사거리
      const target = getNearestEnemy(player.x, player.y, null, strikeRange);
      if (!target) return;


      const jumps = isEvo ? 9 : (2 + w.level), baseDmg = isEvo ? 68 : (28 + w.level * 14), chainRange = (isEvo ? 250 : 185) * stats.areaMult;
      let current = target;
      const hitList = [current];
      playSFX('lightning');

      lightningBolts.push({ points: [{ x: current.x + (Math.random() - 0.5) * 40, y: current.y - 260 }, { x: current.x, y: current.y }], isEvo, life: 0.28, maxLife: 0.28 });
      for (let i = 0; i < jumps && current; i++) {
        const { val, isCrit } = calcDamage(baseDmg);
        current.hp -= val; current.hitFlash = 0.12; current.squash = 0.22;
        spawnFloatingText(current.x, current.y, `⚡${val}`, isEvo ? '#67e8f9' : '#fde047', isCrit);
        spawnParticles(current.x, current.y, isEvo ? '#22d3ee' : '#fde047', 5);
        if (isEvo) explosions.push({ x: current.x, y: current.y, maxRadius: 48 * stats.areaMult, color: '34, 211, 238', life: 0.2, maxLife: 0.2 });
        let nextTarget = null, minD = chainRange;
        for (const e of enemies) {
          if (hitList.includes(e) || e.hp <= 0) continue;
          const d = Math.hypot(e.x - current.x, e.y - current.y);
          if (d < minD) { minD = d; nextTarget = e; }
        }
        if (nextTarget) {
          lightningBolts.push({ points: [{ x: current.x, y: current.y }, { x: nextTarget.x, y: nextTarget.y }], isEvo, life: 0.28, maxLife: 0.28 });
          hitList.push(nextTarget);
        }
        current = nextTarget;
      }
    }
    function fireBoomerang() {
      const w = player.weapons.boomerang, stats = getStats(), isEvo = w.evolved;
      const rangeByLv = [0, 200, 230, 260, 290, 330];
      const maxRange = (isEvo ? 360 : (rangeByLv[w.level] || 420)) * stats.areaMult;

      // 레벨 별 부메랑 갯수
      const count = isEvo ? 4 : [0, 1, 2, 3, 4, 4][w.level] || 1;
      // 부메랑 개당 타겟 수
      const maxTargets = isEvo ? 4 : [0, 2, 2, 2, 3, 4][w.level] || 2;

      const nearestEnemy = getNearestEnemy(player.x, player.y, null, maxRange);
      if (!nearestEnemy) return false;
      const usedFirstTargets = new Set();
      const maxLvRadius = (11 + MAX_ITEM_LEVEL * 1.0) * 0.5;
      const orbitDist = (isEvo ? 48 : 40) * player.scale;
      for (let i = 0; i < count; i++) {
        // 이미 다른 부메랑이 찜한 적(usedFirstTargets)은 제외하고 다음으로 가까운 적을 찾음
        const initialTarget = getNearestEnemy(player.x, player.y, usedFirstTargets, maxRange);
        if (initialTarget) usedFirstTargets.add(initialTarget);
        const orbitAng = w.angle + (i * Math.PI * 2) / count;
        const startX = player.x + Math.cos(orbitAng) * orbitDist;
        const startY = player.y + Math.sin(orbitAng) * orbitDist - 8;
        // 타겟이 있으면 그 적을 향하고, 주변에 적이 부메랑 수보다 적으면 선회 각도 바깥쪽으로 발사
        const angle = initialTarget ? Math.atan2(initialTarget.y - startY, initialTarget.x - startX) : orbitAng;
        const speed = (isEvo ? 800 : 600) * stats.projSpeedMult;
        bullets.push({
          kind: 'boomerang', isEvo, color: isEvo ? '#67e8f9' : '#34d399',
          x: startX, y: startY,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          speed, maxRange, target: initialTarget, remainingHits: maxTargets,
          returning: false, travelDist: 0, spin: w.spin || 0,
          radius: (isEvo ? maxLvRadius * 1.45 : ((11 + w.level * 1.0) * 0.5)) * stats.areaMult,
          damage: isEvo ? 100 : (28 + w.level * 13),
          hitSet: new Set(), life: isEvo ? 4.5 : 4.0
        });
      }
      return true;
    }

    function fireMissile() {
      const w = player.weapons.missile, stats = getStats(), isEvo = w.evolved;
      const maxRange = (isEvo ? 720 : 360) * stats.areaMult;
      const farTargets = enemies
        .filter(e => e.hp > 0 && Math.hypot(e.x - player.x, e.y - player.y) <= maxRange)
        .sort((a, b) => Math.hypot(b.x - player.x, b.y - player.y) - Math.hypot(a.x - player.x, a.y - player.y));
      if (farTargets.length === 0) return;

      const count = isEvo ? 10 : Math.min(6, 1 + Math.ceil(w.level * 0.8));
      const baseDmg = isEvo ? 75 : (28 + w.level * 13);
      const expRadius = (isEvo ? 95 : 58 + w.level * 5) * stats.areaMult;
      const baseSpeed = (isEvo ? 660 : 460 + w.level * 24) * stats.projSpeedMult;

      for (let i = 0; i < count; i++) {
        const target = farTargets[i % farTargets.length];
        const launchAng = player.aimAngle + ((i - (count - 1) / 2) * 0.42) + (Math.random() - 0.5) * 0.2;
        bullets.push({
          kind: 'missile', isEvo, color: isEvo ? '#f97316' : '#f43f5e',
          x: player.x, y: player.y - 10 * player.scale,
          vx: Math.cos(launchAng) * baseSpeed * 0.7, vy: Math.sin(launchAng) * baseSpeed * 0.7,
          speed: baseSpeed, turnRate: isEvo ? 7.5 : 5.2,
          target, expRadius,
          radius: (isEvo ? 16 : 12) * stats.areaMult,
          damage: baseDmg, pierce: 1, hitSet: new Set(), life: 2.6
        });
      }
    }

    function fireBlackhole() {
      const w = player.weapons.blackhole, stats = getStats(), isEvo = w.evolved;
      const count = isEvo ? 2 : 1;
      const pullRadius = (isEvo ? 235 : 80 + w.level * 16) * stats.areaMult;
      const duration = isEvo ? 3.2 : (2.0 + w.level * 0.15);
      const tickDmg = isEvo ? 30 : (10 + w.level * 5);
      const finalDmg = isEvo ? 400 : (50 + w.level * 50);
      const speed = (isEvo ? 420 : 320) * stats.projSpeedMult;

      const avoid = getActiveAoeZones();
      for (let i = 0; i < count; i++) {
        const target = getDensestEnemy(720 * stats.areaMult, pullRadius, avoid);
        if (!target) break;
        avoid.push({ x: target.x, y: target.y, r: pullRadius });

        const ang = Math.atan2(target.y - player.y, target.x - player.x);
        bullets.push({
          kind: 'blackholeOrb', isEvo, level: w.level, color: isEvo ? '#c084fc' : '#818cf8',
          x: player.x, y: player.y - 8 * player.scale,
          destX: target.x, destY: target.y,
          vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
          radius: (isEvo ? 13 : 9) * stats.areaMult,
          pullRadius, duration, tickDmg, finalDmg,
          damage: Math.round(tickDmg), pierce: 1, hitSet: new Set(), life: 0.75
        });
      }
    }

    // 토르의 망치 데미지 수식

    function fireHammer() {
      const w = player.weapons.hammer, stats = getStats(), isEvo = w.evolved;
      // 영웅 일정 범위 내 적 탐색 (Lv.1: 380px ~ Lv.5: 460px, 초월: 540px)
      const searchRange = (isEvo ? 540 : (360 + w.level * 20)) * stats.areaMult;
      const inRange = enemies.filter(e => e.hp > 0 && Math.hypot(e.x - player.x, e.y - player.y) <= searchRange);
      if (inRange.length === 0) return false;

      // 레벨별 최대 타격 적 수: Lv.1(2), Lv.2(4), Lv.3(6), Lv.4(8), Lv.5(10), 초월(12)
      const maxHits = isEvo ? 12 : (w.level * 2);
      const aoeRadius = (isEvo ? 165 : (95 + w.level * 10)) * stats.areaMult;

      // 1순위: 탐색 범위 내 보스가 있으면 가장 가까운 보스를 중심으로 조준
      // 2순위: 보스가 없으면 범위 내 적 밀도가 가장 높은 지점의 적을 중심으로 조준
      const bossesInRange = inRange.filter(e => e.isBoss);
      const target = bossesInRange.length > 0
        ? bossesInRange.sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0]
        : (getDensestEnemy(searchRange, aoeRadius, getActiveAoeZones()) || inRange[0]);

      const aimAngle = Math.atan2(target.y - player.y, target.x - player.x);
      player.aimAngle = aimAngle;
      Object.assign(player, { attackSwing: 0.2, squashX: 1.15, squashY: 0.88 });

      // ▼ 레벨별 최대 총 데미지 풀 (1마리 타격 시 전액, N마리 타격 시 N등분 적용) ▼
      const totalDmg = isEvo ? 3600 : ([0, 400, 800, 1200, 1600, 2000][w.level] || 2000);
      const speed = (isEvo ? 780 : 600) * stats.projSpeedMult;

      bullets.push({
        kind: 'thrownHammer',
        isEvo,
        state: 'flyOut', // flyOut(날아감) -> spinning(커지며 360도 회전) -> returning(복귀)
        x: player.x + Math.cos(aimAngle) * 20,
        y: player.y + Math.sin(aimAngle) * 20 - 6,
        target,
        destX: target.x,
        destY: target.y,
        speed,
        aoeRadius,
        maxHits,
        totalDamage: totalDmg,
        spin: aimAngle,
        spinTimer: 0,
        spinDuration: isEvo ? 0.38 : 0.42, // 360도 1바퀴 회전 시간
        scaleMult: 1.0,
        hitSet: new Set(),
        color: isEvo ? '#facc15' : '#38bdf8',
        life: 5.0
      });
      return true;
    }

    // 오비탈 빔
    // 오비탈 빔 번개 패턴 사전 생성 (첫 발사 렉 방지 및 레벨별 확대 재사용)
    const ORBITAL_BOLT_PATTERNS = [];
    function initOrbitalBoltPatterns() {
      if (ORBITAL_BOLT_PATTERNS.length > 0) return;
      for (let p = 0; p < 1; p++) { // 5가지 모양의 패턴 미리 생성
        const segs = [];
        const trunkCount = 12;
        function buildBranch(nx, ny, angle, dist, depth, thick) {
          if (depth <= 0 || dist < 0.08) return;
          const steps = 4;
          const stepLen = dist / steps;
          let cx = nx, cy = ny, curAng = angle;
          const pts = [{ x: cx, y: cy }];
          for (let s = 0; s < steps; s++) {
            curAng += (Math.random() - 0.5) * 0.55;
            cx += Math.cos(curAng) * stepLen;
            cy += Math.sin(curAng) * stepLen;
            pts.push({ x: cx, y: cy });
            if (depth >= 2 && s > 0 && Math.random() < 0.5) {
              const branchDir = curAng + (Math.random() < 0.5 ? 1 : -1) * (0.4 + Math.random() * 0.45);
              buildBranch(cx, cy, branchDir, dist * 0.62, depth - 1, thick * 0.58);
            }
          }
          segs.push({ pts, tier: 3 - depth });
        }
        for (let b = 0; b < trunkCount; b++) {
          const baseAngle = (Math.PI * 2 / trunkCount) * b + (Math.random() - 0.5) * 0.35;
          // 2) 주줄기 시작 길이 비율: 1.0 -> 0.48 로 수정
          buildBranch(0, 0, baseAngle, 0.48 * (0.85 + Math.random() * 0.2), 3, 1.0);
        }
        ORBITAL_BOLT_PATTERNS.push(segs);
      }
    }

    function fireOrbitalBeam() {
      const w = player.weapons.orbital, stats = getStats(), isEvo = w.evolved;
      // 반경: Lv.1(150) -> Lv.2(175) -> Lv.3(200) -> Lv.4(225) -> Lv.5(250), 초월(300)
      const baseRadius = isEvo ? 300 : (125 + w.level * 25);
      const radius = baseRadius * stats.areaMult;
      // 레벨별 총 데미지 풀 (1마리 피격 시 전액, N마리 피격 시 N등분 균등 분배)
      const totalDmg = isEvo ? 3800 : ([0, 450, 900, 1350, 1800, 2250][w.level] || 2250);

      // 범위 내 살아있는 적 탐색
      const targets = [];
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        if (Math.hypot(e.x - player.x, e.y - player.y) <= radius + e.radius) {
          targets.push(e);
        }
      }

      // 영웅 몸이 전기를 머금고 땅으로 방전되는 지면 갈래번개(스파크 자국) 생성
      // 영웅 중심 원형으로 뻗어 나가는 고밀도 나뭇가지형 다단 분기 번개(스파크 자국) 생성

      // 미리 만들어둔 5가지 패턴 중 하나를 골라 현재 빔 반지름(radius)만큼 확대
      initOrbitalBoltPatterns();
      const template = ORBITAL_BOLT_PATTERNS[Math.floor(Math.random() * ORBITAL_BOLT_PATTERNS.length)];
      const rotOffset = Math.random() * Math.PI * 2;
      const cosR = Math.cos(rotOffset), sinR = Math.sin(rotOffset);
      const baseThick = isEvo ? 3.2 : 2.5;

      const boltSegments = template.map(seg => ({
        tier: seg.tier,
        pts: seg.pts.map(pt => ({
          x: (pt.x * cosR - pt.y * sinR) * radius,
          y: (pt.x * sinR + pt.y * cosR) * radius
        }))
      }));

      orbitalBeams.push({
        x: player.x,
        y: player.y,
        radius,
        isEvo,
        boltSegments,
        hitTargets: targets.map(t => ({ x: t.x, y: t.y })),
        life: 0.48,
        maxLife: 0.48
      });

      screenShake = Math.min(10, screenShake + (isEvo ? 5.5 : 3.0));
      playSFX('orbital');

      spawnParticles(player.x, player.y, isEvo ? '#67e8f9' : '#38bdf8', isEvo ? 20 : 12, 1.3);

      // 범위 내 적들에게 마릿수만큼 균등 데미지 적용
      if (targets.length > 0) {
        const splitBaseDmg = totalDmg / targets.length;
        for (const e of targets) {
          const { val, isCrit } = calcDamage(splitBaseDmg);
          e.hp -= val; e.hitFlash = 0.14; e.squash = 0.28;
          const pdx = e.x - player.x, pdy = e.y - player.y, pdist = Math.hypot(pdx, pdy);
          const knock = e.isBoss ? 5 : (isEvo ? 32 : 18);
          if (pdist > 0) { e.x += (pdx / pdist) * knock; e.y += (pdy / pdist) * knock; }
          spawnFloatingText(e.x, e.y, isCrit ? `⚡${val}!` : val, isCrit ? '#facc15' : '#38bdf8', isCrit);
          spawnParticles(e.x, e.y, isEvo ? '#67e8f9' : '#38bdf8', 5);
        }
      }
    }
  
    function drawBoomerangSprite(x, y, radius, spin, isEvo) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(spin);
      const emojiSize = Math.max(12, Math.round(radius * 2.5));
      ctx.font = `${emojiSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (isEvo) {
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 8;
      }
      ctx.fillText('🪃', 0, 0);
      ctx.restore();
    }

    function drawDroneSprite(x, y, isEvo) {
      ctx.save();
      ctx.translate(x, y);
      const emojiSize = isEvo ? 26 : 20;
      ctx.font = `${emojiSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = isEvo ? '#facc15' : '#e879f9';
      ctx.shadowBlur = isEvo ? 10 : 7;
      ctx.fillText(isEvo ? '🛰️' : '🛸', 0, 0);
      ctx.restore();
    }

    // 묄니르(토르의 망치) 디테일 렌더링 (손잡이 가죽 스트랩 + 메탈 육각 헤드)
    // 묄니르(토르의 망치) 디테일 렌더링 - 망치 비율 고정, 반경 끝을 따라 원운동
    // 첨부 이미지 기반 고퀄리티 토르 망치(묄니르) 렌더링 함수
    function drawThorHammer(scale = 1.0, isEvo = false, isSpinning = false) {
      ctx.save();
      ctx.scale(scale, scale);

      // 1. 손잡이 끝 검은색 가죽 루프 스트랩
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(-28, 0, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 2. 손잡이 끝 은색 폼멜 캡
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-23, -4.5, 5, 9, 2);
      ctx.fill();
      ctx.stroke();

      // 3. 검은색 가죽 손잡이 + 은색 마디 링 4줄
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-18, -3.6, 22, 7.2);
      ctx.fillStyle = '#e2e8f0';
      for (let rx = -15; rx <= 0; rx += 5) {
        ctx.fillRect(rx, -3.8, 1.8, 7.6);
      }

      // 4. 망치 목 부분 은색 연결 링
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(3, -5, 4, 10);

      // 5. 망치 헤드 외곽 은색 베벨(모따기) 프레임
      const hw = 20, hh = 30, hx = 6;
      ctx.shadowBlur = isSpinning ? 22 : (isEvo ? 16 : 10);
      ctx.shadowColor = isEvo ? '#facc15' : '#38bdf8';

      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hx + 3, -hh / 2);
      ctx.lineTo(hx + hw - 3, -hh / 2);
      ctx.lineTo(hx + hw, -hh / 2 + 4);
      ctx.lineTo(hx + hw, hh / 2 - 4);
      ctx.lineTo(hx + hw - 3, hh / 2);
      ctx.lineTo(hx + 3, hh / 2);
      ctx.lineTo(hx, hh / 2 - 4);
      ctx.lineTo(hx, -hh / 2 + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 6. 헤드 중앙 메탈릭 블루(초월 시 황금) 코어 패널
      const innerGrad = ctx.createLinearGradient(hx, -hh / 2, hx + hw, hh / 2);
      if (isEvo) {
        innerGrad.addColorStop(0, '#fef08a');
        innerGrad.addColorStop(0.5, '#eab308');
        innerGrad.addColorStop(1, '#a16207');
      } else {
        innerGrad.addColorStop(0, '#38bdf8');
        innerGrad.addColorStop(0.5, '#0284c7');
        innerGrad.addColorStop(1, '#1e3a8a');
      }
      ctx.fillStyle = innerGrad;
      ctx.fillRect(hx + 2.5, -hh / 2 + 3.5, hw - 5, hh - 7);

      // 7. 표면 번개 균열 라인 (이미지 디테일 반영)
      ctx.strokeStyle = isEvo ? '#ffffff' : '#bae6fd';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const cx = hx + hw / 2, cy = 0;
      ctx.moveTo(cx, cy); ctx.lineTo(cx - 5, -9); ctx.lineTo(cx - 2, -12);
      ctx.moveTo(cx, cy); ctx.lineTo(cx + 5, -7); ctx.lineTo(cx + 7, -11);
      ctx.moveTo(cx, cy); ctx.lineTo(cx - 6, 6); ctx.lineTo(cx - 3, 11);
      ctx.moveTo(cx, cy); ctx.lineTo(cx + 5, 8); ctx.lineTo(cx + 2, 12);
      ctx.stroke();

      // 중심 번개 코어 점
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
