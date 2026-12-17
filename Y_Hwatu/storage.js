    /**
     * 2. IndexedDB 영구 저장소 & 무손실 SVG 경량화 엔진
     */
    const SPRITE_COLS = 8;
    const SPRITE_ROWS = 6;
    const DB_NAME = 'MinhwatuSharedCardsDB';
    const DB_VERSION = 1;
    const STORE_NAME = 'cards';
    const LEGACY_STORAGE_KEY = 'minhwatu_cropped_cards_v4';
    let croppedCardMap = null;

    class MinhwatuIndexedDB {
      constructor() {
        this.dbPromise = null;
      }

      open() {
        if (this.dbPromise) return this.dbPromise;
        this.dbPromise = new Promise((resolve, reject) => {
          if (!window.indexedDB) {
            reject(new Error('이 브라우저는 IndexedDB를 지원하지 않습니다.'));
            return;
          }
          const req = indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME, { keyPath: 'cardId' });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        return this.dbPromise;
      }

      async saveCards(mapObj) {
        const db = await this.open();
        return new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          Object.entries(mapObj).forEach(([id, dataUrl]) => {
            store.put({
              cardId: Number(id),
              dataUrl,
              updatedAt: Date.now()
            });
          });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }

      async loadAllCards() {
        const db = await this.open();
        return new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const req = store.getAll();
          req.onsuccess = () => {
            const rows = req.result || [];
            if (rows.length === 0) {
              resolve(null);
              return;
            }
            const mapObj = {};
            rows.forEach((row) => {
              mapObj[row.cardId] = row.dataUrl;
            });
            resolve(mapObj);
          };
          req.onerror = () => reject(req.error);
        });
      }

      async clearAllCards() {
        const db = await this.open();
        return new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          const req = store.clear();
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        });
      }
    }

    const cardsDB = new MinhwatuIndexedDB();

    function optimizeSvgLossless(rawSvg) {
      let svg = rawSvg.trim();
      svg = svg.replace(/<\?xml[\s\S]*?\?>/gi, '');
      svg = svg.replace(/<!DOCTYPE[\s\S]*?>/gi, '');
      svg = svg.replace(/<!--[\s\S]*?-->/gi, '');
      svg = svg.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');
      svg = svg.replace(/<title[\s\S]*?<\/title>/gi, '');
      svg = svg.replace(/<desc[\s\S]*?<\/desc>/gi, '');
      svg = svg.replace(/<sodipodi:namedview[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/gi, '');
      svg = svg.replace(/<inkscape:perspective[\s\S]*?(?:\/>|<\/inkscape:perspective>)/gi, '');
      svg = svg.replace(/\s+(?:inkscape|sodipodi|sketch|figma|serif|xmlns:(?:inkscape|sodipodi|xlink|dc|cc|rdf|i|x|graph))="[^"]*"/gi, '');
      svg = svg.replace(/\s+data-name="[^"]*"/gi, '');
      svg = svg.replace(/\s+xml:space="[^"]*"/gi, '');
      svg = svg.replace(/[\r\n\t]+/g, ' ');
      svg = svg.replace(/>\s+</g, '><');
      svg = svg.replace(/\s{2,}/g, ' ');
      svg = svg.replace(/\s+\/>/g, '/>');
      svg = svg.replace(/\s+>/g, '>');
      svg = svg.replace(/<defs\s*\/>/gi, '').replace(/<defs>\s*<\/defs>/gi, '');
      svg = svg.replace(/<g[^>]*>\s*<\/g>/gi, '');
      if (!/preserveAspectRatio\s*=/i.test(svg)) {
        svg = svg.replace(/<svg\b/i, '<svg preserveAspectRatio="none"');
      }
      return svg.trim();
    }
    /**
     * 3. 원본 화투 이미지 다중 SVG 파일 및 단일 이미지 로드·저장 (IndexedDB 영구 저장)
     */
    const btnLoadSprite = document.getElementById('btn-load-sprite');
    const btnClearSprite = document.getElementById('btn-clear-sprite');
    const spriteFileInput = document.getElementById('sprite-file-input');

    function updateSpriteButtonUI(count = 0) {
      if (count > 0) {
        btnLoadSprite.textContent = `✅ DB 저장됨 ${count}/48장 (변경)`;
        btnLoadSprite.classList.add('loaded');
        btnClearSprite.style.display = 'inline-block';
      } else {
        btnLoadSprite.textContent = '🖼️ 원본 그림 입히기';
        btnLoadSprite.classList.remove('loaded');
        btnClearSprite.style.display = 'none';
      }
    }

    async function saveCardMapToIndexedDB(mapObj) {
      try {
        await cardsDB.saveCards(mapObj);
        return true;
      } catch (dbErr) {
        console.warn('IndexedDB 저장 실패:', dbErr);
        return false;
      }
    }

    async function restoreCardsFromDB() {
      try {
        let loaded = await cardsDB.loadAllCards();

        if (!loaded) {
          const legacyJSON = localStorage.getItem(LEGACY_STORAGE_KEY);
          if (legacyJSON) {
            const parsed = JSON.parse(legacyJSON);
            if (parsed && Object.keys(parsed).length > 0) {
              loaded = parsed;
              await cardsDB.saveCards(loaded);
              localStorage.removeItem(LEGACY_STORAGE_KEY);
            }
          }
        }

        if (loaded && Object.keys(loaded).length > 0) {
          croppedCardMap = loaded;
          const count = Object.keys(croppedCardMap).length;
          updateSpriteButtonUI(count);
          renderAll();
        }
      } catch (err) {
        console.warn('IndexedDB 이미지 복원 생략:', err);
      }
    }

    btnClearSprite.addEventListener('click', async () => {
      await cardsDB.clearAllCards();
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      croppedCardMap = null;
      updateSpriteButtonUI(0);
      sound.playSlap(0.75, false);
      renderAll();
      showToast('🗑️ 저장된 원본 화투패가 초기화되었습니다.');
    });

    btnLoadSprite.addEventListener('click', () => {
      spriteFileInput.click();
    });

    spriteFileInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      const svgFiles = files.filter((f) => f.name.toLowerCase().endsWith('.svg') || f.type === 'image/svg+xml');

      if (svgFiles.length > 1 || (svgFiles.length === 1 && files.length === 1)) {
        const texts = await Promise.all(svgFiles.map((f) => f.text()));
        const isSingleSheetSvg = svgFiles.length === 1 && (texts[0].match(/\bid\s*=\s*["']hwatu\d{1,2}_[1-4]["']/gi) || []).length > 4;

        if (!isSingleSheetSvg) {
          const nextMap = Object.assign({}, croppedCardMap || {});
          let matchedCount = 0;
          let totalRawBytes = 0;
          let totalMinBytes = 0;

          texts.forEach((txt, idx) => {
            const parsed = parseSingleSvgCardFile(txt, svgFiles[idx].name);
            if (parsed) {
              nextMap[parsed.cardId] = parsed.dataUrl;
              matchedCount++;
              totalRawBytes += parsed.rawBytes;
              totalMinBytes += parsed.minBytes;
            }
          });

          if (matchedCount > 0) {
            croppedCardMap = nextMap;
            const totalLoaded = Object.keys(croppedCardMap).length;
            const savedToDB = await saveCardMapToIndexedDB(croppedCardMap);
            updateSpriteButtonUI(totalLoaded);
            sound.playBonus();
            renderAll();

            const savedPct = totalRawBytes > 0
              ? Math.max(0, Math.round(((totalRawBytes - totalMinBytes) / totalRawBytes) * 100))
              : 0;
            const minKB = (totalMinBytes / 1024).toFixed(1);
            const dbLabel = savedToDB ? 'IndexedDB 영구저장 완료' : '세션 적용';
            showToast(`✨ SVG ${matchedCount}장 무손실 경량화(${minKB}KB, -${savedPct}%) & ${dbLabel}! (${totalLoaded}/48장)`);
          } else {
            showToast('⚠️ SVG 내부에서 hwatu1_1~12_4 태그를 찾지 못했습니다.');
          }
          spriteFileInput.value = '';
          return;
        }
      }

      const file = files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          croppedCardMap = sliceExactHwatuCards(img);
          const savedToDB = await saveCardMapToIndexedDB(croppedCardMap);
          updateSpriteButtonUI(48);
          sound.playBonus();
          renderAll();
          showToast(`✂️ 48장 재단 및 ${savedToDB ? 'IndexedDB 영구 저장' : '적용'} 완료!`);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      spriteFileInput.value = '';
    });
