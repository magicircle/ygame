// 1. Web Audio API 기반 얇은 경질 플라스틱 화투패 충돌음 합성기 ('짝!' / '딱!')
     
    class HwatuSoundEngine {
      constructor() {
        this.ctx = null;
        this.volume = 0.8;
        this.masterGain = null;
        this.safetyCeiling = null;
        this.limiter = null;
        this.noiseBuffer = null;
      }

      async ensureReady() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AudioCtx();

          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(this.volume * 1.15, this.ctx.currentTime);

          this.limiter = this.ctx.createDynamicsCompressor();
          this.limiter.threshold.setValueAtTime(-1.2, this.ctx.currentTime);
          this.limiter.knee.setValueAtTime(0.0, this.ctx.currentTime);
          this.limiter.ratio.setValueAtTime(20.0, this.ctx.currentTime);
          this.limiter.attack.setValueAtTime(0.0003, this.ctx.currentTime);
          this.limiter.release.setValueAtTime(0.035, this.ctx.currentTime);

          this.safetyCeiling = this.ctx.createGain();
          this.safetyCeiling.gain.setValueAtTime(0.94, this.ctx.currentTime);

          this.masterGain.connect(this.limiter);
          this.limiter.connect(this.safetyCeiling);
          this.safetyCeiling.connect(this.ctx.destination);

          const dur = 0.036;
          const bufferSize = Math.floor(this.ctx.sampleRate * dur);
          this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const output = this.noiseBuffer.getChannelData(0);
          let seed = 1337;
          for (let i = 0; i < bufferSize; i++) {
            seed = (seed * 16807) % 2147483647;
            const rand = (seed / 2147483647) * 2 - 1;
            const env = Math.exp(-i / (this.ctx.sampleRate * 0.0068));
            output[i] = rand * env * 0.92;
          }
        }

        if (this.ctx.state === 'suspended') {
          await this.ctx.resume();
        }
      }

      setVolume(val) {
        this.volume = Math.max(0, Math.min(1, val / 100));
        if (this.ctx && this.masterGain) {
          this.masterGain.gain.setTargetAtTime(this.volume * 1.15, this.ctx.currentTime, 0.01);
        }
      }

      async playSlap(intensity = 1.0, isCardOnCard = false) {
        if (this.volume <= 0) return;
        await this.ensureReady();

        const now = this.ctx.currentTime + 0.006;
        const hitScaleNorm = Math.max(0, Math.min(1.0, intensity));
        const hits = isCardOnCard ? [0, 0.016] : [0];

        hits.forEach((delay, idx) => {
          const t = now + delay;
          const hitScale = idx === 0 ? 1.0 : 0.7;
          const dur = 0.034;

          const noise = this.ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;

          const hp = this.ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(1250, t);

          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(isCardOnCard ? 3300 : 2900, t);
          bp.Q.setValueAtTime(1.35, t);

          const noiseGain = this.ctx.createGain();
          const peakNoise = 0.92 * hitScaleNorm * hitScale;
          noiseGain.gain.setValueAtTime(0.0001, t);
          noiseGain.gain.linearRampToValueAtTime(peakNoise, t + 0.001);
          noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          noise.connect(hp);
          hp.connect(bp);
          bp.connect(noiseGain);
          noiseGain.connect(this.masterGain);
          noise.start(t);

          const clickOsc = this.ctx.createOscillator();
          const clickGain = this.ctx.createGain();
          clickOsc.type = 'triangle';
          const startFreq = isCardOnCard ? 2250 : 1920;
          clickOsc.frequency.setValueAtTime(startFreq, t);
          clickOsc.frequency.exponentialRampToValueAtTime(680, t + 0.022);

          const peakClick = 0.56 * hitScaleNorm * hitScale;
          clickGain.gain.setValueAtTime(0.0001, t);
          clickGain.gain.linearRampToValueAtTime(peakClick, t + 0.001);
          clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);

          clickOsc.connect(clickGain);
          clickGain.connect(this.masterGain);
          clickOsc.start(t);
          clickOsc.stop(t + 0.026);
        });
      }

      playFlip() {
        this.playSlap(0.82, false);
      }

      playClashSpark() {
        this.playSlap(1.0, true);
      }

      async playBonus() {
        if (this.volume <= 0) return;
        await this.ensureReady();
        const now = this.ctx.currentTime + 0.006;
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.065);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
          gain.gain.linearRampToValueAtTime(0.24, now + idx * 0.065 + 0.005);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.24);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now + idx * 0.065);
          osc.stop(now + idx * 0.065 + 0.25);
        });
      }
    }

    const sound = new HwatuSoundEngine();

    ['pointerdown', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, () => {
        sound.ensureReady();
      }, { once: true });
    });

    const volSlider = document.getElementById('volume-slider');
    const volText = document.getElementById('vol-text');
    const volIcon = document.getElementById('vol-icon');

    volSlider.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      sound.setVolume(v);
      if (volText) volText.textContent = `${v}%`;
      volIcon.textContent = v === 0 ? '🔇' : v < 45 ? '🔉' : '🔊';
    });

    volIcon.addEventListener('click', () => {
      if (sound.volume > 0) {
        volSlider.dataset.prev = volSlider.value;
        volSlider.value = 0;
      } else {
        volSlider.value = volSlider.dataset.prev || 80;
      }
      volSlider.dispatchEvent(new Event('input'));
    });
