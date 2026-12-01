// Direct clone of lethao BGM audio player (`bgm.mp3`, loop, vol 0.35) with safe procedural fallback

class BgmSoundEngine {
  private audioEl: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private fallbackCtx: AudioContext | null = null;
  private fallbackTimer: number | null = null;
  private active = false;
  private loadingPromise: Promise<void> | null = null;

  isPlaying(): boolean {
    return this.active;
  }

  private async ensureAudio(): Promise<void> {
    if (this.audioEl) return;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = (async () => {
      try {
        const res = await fetch('bgm.mp3');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        this.objectUrl = URL.createObjectURL(blob);
        const audio = new Audio(this.objectUrl);
        audio.loop = true;
        audio.volume = 0.35;
        this.audioEl = audio;
      } catch {
        this.audioEl = null;
      }
    })();

    return this.loadingPromise;
  }

  toggle(): boolean {
    if (this.active) {
      this.stop();
    } else {
      void this.start();
    }
    return this.active;
  }

  async start(): Promise<void> {
    if (this.active) return;
    this.active = true;

    await this.ensureAudio();
    if (!this.active) return;

    if (this.audioEl) {
      try {
        await this.audioEl.play();
        return;
      } catch {
        // Fallback to Web Audio ambient chimes if play fails
      }
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.fallbackCtx) this.fallbackCtx = new AudioCtx();
    if (this.fallbackCtx.state === 'suspended') {
      void this.fallbackCtx.resume();
    }

    const freqs = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33];
    const playTone = () => {
      if (!this.fallbackCtx || !this.active) return;
      const now = this.fallbackCtx.currentTime;
      const osc = this.fallbackCtx.createOscillator();
      const gain = this.fallbackCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freqs[Math.floor(Math.random() * freqs.length)];
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
      osc.connect(gain);
      gain.connect(this.fallbackCtx.destination);
      osc.start(now);
      osc.stop(now + 2.7);
    };
    playTone();
    this.fallbackTimer = window.setInterval(playTone, 2500);
  }

  stop(): void {
    this.active = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.fallbackTimer !== null) {
      window.clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.fallbackCtx && this.fallbackCtx.state === 'running') {
      void this.fallbackCtx.suspend().catch(() => {});
    }
  }
}

export const soundEngine = new BgmSoundEngine();
