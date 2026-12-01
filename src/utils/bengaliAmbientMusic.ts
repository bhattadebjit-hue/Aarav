// Soft ambient Bengali Raga Yaman / Bansuri-Santoor synthesizer using Web Audio API
// Disabled by default; starts only on explicit user interaction.

class BengaliAmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private melodyTimer: number | null = null;
  private playing = false;

  // Raga Yaman / Kalyan serene evening frequencies (Sa = C4 = 261.63 Hz)
  private readonly notes = [
    261.63, // Sa
    293.66, // Re
    329.63, // Ga
    369.99, // Ma (Tivra)
    392.0,  // Pa
    440.0,  // Dha
    493.88, // Ni
    523.25, // Sa'
  ];

  private readonly phrase = [4, 2, 1, 0, 2, 3, 4, 6, 7, 6, 4, 3, 2, 1, 0];
  private step = 0;

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(): void {
    if (this.playing) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.16, now + 1.4);
    this.masterGain.connect(this.ctx.destination);

    // Warm low-pass filter for silky traditional tone
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.connect(this.masterGain);

    // Soft Tanpura drone (Sa + Pa)
    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.18, now);
    droneGain.connect(filter);

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sine';
    this.droneOsc1.frequency.setValueAtTime(130.81, now); // Low Sa
    this.droneOsc1.connect(droneGain);
    this.droneOsc1.start(now);

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.setValueAtTime(196.0, now); // Low Pa
    const paGain = this.ctx.createGain();
    paGain.gain.setValueAtTime(0.08, now);
    this.droneOsc2.connect(paGain);
    paGain.connect(filter);
    this.droneOsc2.start(now);

    this.playing = true;
    this.scheduleNextNote(filter);
  }

  private scheduleNextNote(destination: AudioNode): void {
    if (!this.playing || !this.ctx) return;

    const noteIndex = this.phrase[this.step % this.phrase.length];
    this.step += 1;
    const freq = this.notes[noteIndex];

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Gentle bansuri / santoor bloom envelope
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.24, now + 0.35);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

    osc.connect(noteGain);
    noteGain.connect(destination);

    osc.start(now);
    osc.stop(now + 2.5);

    this.melodyTimer = window.setTimeout(() => {
      this.scheduleNextNote(destination);
    }, 1550);
  }

  public stop(): void {
    if (!this.playing) return;
    this.playing = false;

    if (this.melodyTimer !== null) {
      window.clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      const d1 = this.droneOsc1;
      const d2 = this.droneOsc2;
      window.setTimeout(() => {
        try {
          d1?.stop();
          d2?.stop();
        } catch {
          // ignore if already stopped
        }
      }, 500);
    }

    this.droneOsc1 = null;
    this.droneOsc2 = null;
  }

  public toggle(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }
}

export const ambientMusic = new BengaliAmbientMusicEngine();
