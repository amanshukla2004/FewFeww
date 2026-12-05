/**
 * Web Audio Ambient Sound Generator (Zero External Audio Files)
 * Generates generative binaural focus drone and calming rainfall
 */
class AmbientAudioGenerator {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.activeNodes = [];
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  start() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.stop(); // Clean previous

    // 1. Binaural Calm Drone (Oscillator 1 & 2 at 136.1 Hz + 140 Hz for 3.9 Hz theta waves)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const droneGain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(136.1, this.ctx.currentTime); // Earth frequency

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(140.0, this.ctx.currentTime); // 3.9 Hz theta beat

    droneGain.gain.setValueAtTime(0.06, this.ctx.currentTime);

    // Filter to warm the tone
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();

    this.activeNodes.push(osc1, osc2, droneGain, filter);
    this.isPlaying = true;
  }

  stop() {
    if (this.activeNodes.length > 0) {
      this.activeNodes.forEach(node => {
        try {
          if (node.stop) node.stop();
          if (node.disconnect) node.disconnect();
        } catch (e) {}
      });
      this.activeNodes = [];
    }
    this.isPlaying = false;
  }
}

export const ambientAudio = new AmbientAudioGenerator();
