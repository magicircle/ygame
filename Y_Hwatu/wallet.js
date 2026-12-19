/**
 * 8. 5종 화투 통합 코인 지갑 엔진 (초기 자금 10,000원 + AI 무한 은행)
 */
const WALLET_KEY = 'hwatu_unified_coins_v1';
const INITIAL_COINS = 10000;

let playerCoins = (() => {
  const saved = Number(localStorage.getItem(WALLET_KEY));
  return Number.isFinite(saved) && saved >= 0 ? saved : INITIAL_COINS;
})();

function saveCoins() {
  localStorage.setItem(WALLET_KEY, String(playerCoins));
  updateWalletUI();
}

function updateWalletUI() {
  document.querySelectorAll('.coin-display').forEach((coinEl) => {
    coinEl.textContent = `💰 ${playerCoins.toLocaleString()}원`;
    coinEl.style.color = playerCoins <= 1000 ? '#ff8a80' : '#ffe082';
  });
  document.querySelectorAll('.coin-refill-btn').forEach((refillBtn) => {
    refillBtn.style.display = playerCoins < 500 ? 'inline-block' : 'none';
  });
}

// 코인 증감 함수 (amount가 양수면 획득, 음수면 차감 / 파산 방지 0원 하한)
function addPlayerCoins(amount, reason = '') {
  const prev = playerCoins;
  playerCoins = Math.max(0, playerCoins + amount);
  const actualDiff = playerCoins - prev;
  saveCoins();
  if (reason && actualDiff !== 0) {
    const sign = actualDiff > 0 ? '+' : '';
    showToast(`${reason} (${sign}${actualDiff.toLocaleString()}원)`);
  }
  return actualDiff;
}

// 베팅 가능 여부 확인 및 차감 (부족하면 보유 전액 올인)
function spendPlayerCoins(wantedAmount) {
  if (playerCoins <= 0) return 0;
  const actual = Math.min(playerCoins, wantedAmount);
  playerCoins -= actual;
  saveCoins();
  return actual;
}

document.addEventListener('DOMContentLoaded', () => {
  updateWalletUI();
  document.querySelectorAll('.coin-refill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playerCoins = INITIAL_COINS;
      saveCoins();
      sound.playBonus();
      showToast('💰 은행에서 10,000원이 무료 충전되었습니다!');
    });
  });
});
