// ================= [Web Audio API 효과음 엔진 (sound.js)] =================
let audioCtx = null;
let masterVolume = 0.45;
let isMuted = false;
const sfxCooldowns = {};

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}

["pointerdown", "keydown"].forEach((evt) =>
  window.addEventListener(evt, initAudio, { passive: true }),
);
window.addEventListener("focus", initAudio);

function initSoundUI() {
  const volumeSlider = document.getElementById("volumeSlider");
  const muteBtn = document.getElementById("muteBtn");
  if (volumeSlider && muteBtn) {
    volumeSlider.addEventListener("input", (e) => {
      masterVolume = Number(e.target.value) / 100;
      isMuted = masterVolume <= 0;
      muteBtn.textContent = isMuted ? "🔇" : masterVolume < 0.4 ? "🔉" : "🔊";
    });
    muteBtn.addEventListener("click", (e) => {
      e.currentTarget.blur();
      isMuted = !isMuted;
      if (!isMuted && masterVolume <= 0) {
        masterVolume = 0.45;
        volumeSlider.value = 45;
      }
      muteBtn.textContent = isMuted ? "🔇" : masterVolume < 0.4 ? "🔉" : "🔊";
    });
  }
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initSoundUI);
} else {
  initSoundUI();
}

function playSFX(type) {
  if (isMuted || masterVolume <= 0) return;
  initAudio();
  if (!audioCtx) return;

  const now = performance.now();
  const minGap =
    {
      gem: 55,
      sword: 95,
      lightning: 120,
      boomerang: 65,
      hammer: 150,
      orbital: 180,
      explosion: 110,
      firework: 90,
      hurt: 220,
      dash: 150,
      heal: 150,
      magnet: 200,
      levelup: 300,
      chest: 300,
      boss: 500,
    }[type] || 60;

  if (sfxCooldowns[type] && now - sfxCooldowns[type] < minGap) return;
  sfxCooldowns[type] = now;

  const t = audioCtx.currentTime;
  const vol = masterVolume;

  // 톤(음계) 생성기
  const makeOsc = (wave, startFreq, endFreq, dur, gainVal, delay = 0) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(startFreq, t + delay);
    if (endFreq && endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        t + delay + dur,
      );
    }
    gain.gain.setValueAtTime(0.001, t + delay);
    gain.gain.linearRampToValueAtTime(gainVal * vol, t + delay + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + delay + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t + delay);
    osc.stop(t + delay + dur + 0.02);
  };

  // 질감(바람/폭발/스파크) 노이즈 생성기
  const makeNoise = (
    dur,
    filterType,
    filterFreq,
    gainVal,
    delay = 0,
    qVal = 1.0,
  ) => {
    const bufSize = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;

    const filter = audioCtx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, t + delay);
    filter.Q.setValueAtTime(qVal, t + delay);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, t + delay);
    gain.gain.linearRampToValueAtTime(gainVal * vol, t + delay + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(t + delay);
  };

  switch (type) {
    case "gem": // 가볍고 영롱한 크리스탈 팅- 소리
      makeOsc("sine", 1150 + Math.random() * 200, 1650, 0.06, 0.11);
      break;
    case "sword": // 날카롭게 바람을 가르는 휘두름 소리
      makeNoise(0.11, "bandpass", 1400, 0.26, 0, 1.8);
      makeOsc("sine", 220, 85, 0.08, 0.12);
      break;
    case "boomerang": // 나무 작대기로 가볍게 툭~ 때리는 타격음
      const pitchShift = 0.94 + Math.random() * 0.12;
      makeOsc("sine", 340 * pitchShift, 145 * pitchShift, 0.055, 0.28);
      makeNoise(0.11, "bandpass", 450, 0.12, 0, 2.5);
      break;
    case "lightning": // 날카로운 전격 파열음
      makeNoise(0.09, "highpass", 2200, 0.22);
      makeOsc("sawtooth", 780, 190, 0.09, 0.1);
      break;
    case "orbital": // 치리릿~ 방전음
      makeNoise(0.012, "highpass", 5000, 0.12, 0.11);
      makeNoise(0.015, "bandpass", 1000, 0.24, 0, 1.4);
      makeNoise(0.055, "bandpass", 3100, 0.28, 0.055, 1.4);
      break;
    case "hammer": // 묵직한 쇠망치 금속 타격음
      makeNoise(0.22, "lowpass", 650, 0.1, 0, 1.0);
      makeNoise(0.06, "bandpass", 850, 0.12, 0, 1.5);
      makeOsc("triangle", 270, 270, 0.24, 0.12);
      break;
    case "explosion": // 묵직한 저음 폭발 파열음
      makeOsc("sine", 110, 28, 0.35, 0.44);
      makeNoise(0.3, "lowpass", 380, 0.36);
      break;
    case "firework": // 묵직하고 탄력 있는 호밍미사일 폭발음
      makeOsc("sine", 165, 38, 0.22, 0.34);
      makeOsc("triangle", 95, 28, 0.26, 0.28);
      makeNoise(0.2, "lowpass", 520, 0.28);
      break;
    case "dash": // 짧은 대시 바람음
      makeNoise(0.13, "bandpass", 1600, 0.24, 0, 1.2);
      break;
    case "hurt": // 묵직한 피격음
      makeOsc("sawtooth", 140, 55, 0.18, 0.32);
      makeNoise(0.12, "lowpass", 500, 0.25);
      break;
    case "heal": // 따뜻한 회복음
      makeOsc("sine", 523.25, 659.25, 0.18, 0.2, 0);
      makeOsc("sine", 659.25, 783.99, 0.22, 0.2, 0.08);
      break;
    case "magnet": // 빨아들이는 공명음
      makeOsc("sine", 260, 680, 0.25, 0.2);
      break;
    case "levelup": // 맑은 레벨업 차임 화음
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
        makeOsc("sine", f, f, 0.28, 0.22, idx * 0.065),
      );
      break;
    case "chest": // 영롱한 상자 아르페지오
      [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, idx) =>
        makeOsc("sine", f, f, 0.32, 0.24, idx * 0.075),
      );
      break;
    case "boss": // 위협적인 보스 경고 울림
      makeOsc("sawtooth", 85, 62, 0.45, 0.32, 0);
      makeOsc("sine", 75, 45, 0.55, 0.45, 0.15);
      break;
  }
}
