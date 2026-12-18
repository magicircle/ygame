/**
 * 2. IndexedDB 영구 저장소 & 무손실 SVG 경량화 엔진
 */
const SPRITE_COLS = 8;
const SPRITE_ROWS = 6;
const DB_NAME = "MinhwatuSharedCardsDB";
const DB_VERSION = 1;
const STORE_NAME = "cards";
const LEGACY_STORAGE_KEY = "minhwatu_cropped_cards_v4";
let croppedCardMap = null;

class MinhwatuIndexedDB {
  constructor() {
    this.dbPromise = null;
  }

  open() {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("이 브라우저는 IndexedDB를 지원하지 않습니다."));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "cardId" });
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
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      Object.entries(mapObj).forEach(([id, dataUrl]) => {
        store.put({
          cardId: Number(id),
          dataUrl,
          updatedAt: Date.now(),
        });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async loadAllCards() {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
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
      const tx = db.transaction(STORE_NAME, "readwrite");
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
  svg = svg.replace(/<\?xml[\s\S]*?\?>/gi, "");
  svg = svg.replace(/<!DOCTYPE[\s\S]*?>/gi, "");
  svg = svg.replace(/<!--[\s\S]*?-->/gi, "");
  svg = svg.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");
  svg = svg.replace(/<title[\s\S]*?<\/title>/gi, "");
  svg = svg.replace(/<desc[\s\S]*?<\/desc>/gi, "");
  svg = svg.replace(
    /<sodipodi:namedview[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/gi,
    "",
  );
  svg = svg.replace(
    /<inkscape:perspective[\s\S]*?(?:\/>|<\/inkscape:perspective>)/gi,
    "",
  );
  svg = svg.replace(
    /\s+(?:inkscape|sodipodi|sketch|figma|serif|xmlns:(?:inkscape|sodipodi|xlink|dc|cc|rdf|i|x|graph))="[^"]*"/gi,
    "",
  );
  svg = svg.replace(/\s+data-name="[^"]*"/gi, "");
  svg = svg.replace(/\s+xml:space="[^"]*"/gi, "");
  svg = svg.replace(/[\r\n\t]+/g, " ");
  svg = svg.replace(/>\s+</g, "><");
  svg = svg.replace(/\s{2,}/g, " ");
  svg = svg.replace(/\s+\/>/g, "/>");
  svg = svg.replace(/\s+>/g, ">");
  svg = svg.replace(/<defs\s*\/>/gi, "").replace(/<defs>\s*<\/defs>/gi, "");
  svg = svg.replace(/<g[^>]*>\s*<\/g>/gi, "");
  if (!/preserveAspectRatio\s*=/i.test(svg)) {
    svg = svg.replace(/<svg\b/i, '<svg preserveAspectRatio="none"');
  }
  return svg.trim();
}
/**
 * 3. 원본 화투 이미지 다중 SVG 파일 및 단일 이미지 로드·저장 (IndexedDB 영구 저장)
 */
const btnLoadSprite = document.getElementById("btn-load-sprite");
const btnClearSprite = document.getElementById("btn-clear-sprite");
const spriteFileInput = document.getElementById("sprite-file-input");

function updateSpriteButtonUI(count = 0) {
  if (!btnLoadSprite || !btnClearSprite) return;
  if (count > 0) {
    btnLoadSprite.textContent = `✅ DB 저장됨 ${count}/48장 (변경)`;
    btnLoadSprite.classList.add("loaded");
    btnClearSprite.style.display = "inline-block";
  } else {
    btnLoadSprite.textContent = "🖼️ 원본 그림 입히기";
    btnLoadSprite.classList.remove("loaded");
    btnClearSprite.style.display = "none";
  }
}

async function saveCardMapToIndexedDB(mapObj) {
  try {
    await cardsDB.saveCards(mapObj);
    return true;
  } catch (dbErr) {
    console.warn("IndexedDB 저장 실패:", dbErr);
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
    console.warn("IndexedDB 이미지 복원 생략:", err);
  }
}

if (btnClearSprite && btnLoadSprite && spriteFileInput) {
  btnClearSprite.addEventListener("click", async () => {
    await clearCardsFromDB();
    customCardImages.clear();
    updateSpriteButtonUI(0);
    renderAll();
    alert("저장된 화투 그림을 삭제하고 기본 벡터 그림으로 복원했습니다.");
  });

  btnLoadSprite.addEventListener("click", () => {
    spriteFileInput.click();
  });

  spriteFileInput.addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const parsedEntries = [];
    let loadedCount = 0;

    for (const file of files) {
      const key = parseCardKeyFromFilename(file.name);
      if (!key) continue;
      try {
        const dataUrl = await readFileAsDataURL(file);
        customCardImages.set(key, dataUrl);
        parsedEntries.push({ key, dataUrl });
        loadedCount++;
      } catch (err) {
        console.error("이미지 읽기 오류:", file.name, err);
      }
    }

    if (parsedEntries.length > 0) {
      await saveCardsToDB(parsedEntries);
    }

    const totalSaved = customCardImages.size;
    updateSpriteButtonUI(totalSaved);

    if (loadedCount > 0) {
      renderAll();
      alert(
        `총 ${loadedCount}장의 화투 그림을 입혀 브라우저 DB에 영구 저장했습니다!\n(현재 총 ${totalSaved}/48장 저장됨)`,
      );
    } else {
      alert(
        "인식할 수 있는 파일명이 없습니다.\n예: a1.png, b2.jpg, 1-1.png 등의 파일명으로 선택해 주세요.",
      );
    }

    spriteFileInput.value = "";
  });
}
