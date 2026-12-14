(() => {
  const Game = (window.MyOtherSelf = window.MyOtherSelf || {});

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    tone(freq, duration = 0.12, type = 'sine', gain = 0.08, slideTo = null) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    jump(isShadow) {
      if (isShadow) {
        this.tone(310, 0.16, 'sine', 0.05, 520);
      } else {
        this.tone(180, 0.12, 'triangle', 0.07, 290);
      }
    }

    focusSwitch(isShadow) {
      this.tone(isShadow ? 440 : 280, 0.1, 'sine', 0.05, isShadow ? 560 : 220);
    }

    switchActivated(isShadow) {
      this.tone(isShadow ? 523 : 392, 0.18, 'triangle', 0.07, isShadow ? 659 : 494);
    }

    lamp() {
      this.tone(330, 0.14, 'sine', 0.06, 440);
    }

    doorOpen() {
      this.tone(392, 0.18, 'triangle', 0.08);
      setTimeout(() => this.tone(494, 0.18, 'triangle', 0.08), 90);
      setTimeout(() => this.tone(587, 0.28, 'sine', 0.09), 180);
    }

    memory() {
      this.tone(587, 0.22, 'sine', 0.07);
      setTimeout(() => this.tone(784, 0.3, 'sine', 0.07), 110);
    }

    blocked() {
      this.tone(140, 0.1, 'sawtooth', 0.04, 95);
    }

    win() {
      [523, 659, 784, 1046].forEach((note, i) => {
        setTimeout(() => this.tone(note, 0.28, 'sine', 0.08), i * 110);
      });
    }
  }

  Game.audio = new SoundFX();
})();
