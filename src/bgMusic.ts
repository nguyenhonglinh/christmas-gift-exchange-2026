type Listener = (playing: boolean, available: boolean, awaitingGesture: boolean) => void;

const TARGET_VOLUME = 0.85;
const START_VOLUME = 0.65;
const FADE_MS = 450;

export class BackgroundMusic {
  private audio: HTMLAudioElement;
  private playing = false;
  private available = true;
  private mutedByUser = false;
  private resumeOnVisible = false;
  private fadeTimer: number | null = null;
  private listeners = new Set<Listener>();
  private lifecycleAbort = new AbortController();

  constructor(src: string) {
    const existing = document.getElementById('bgmAudio') as HTMLAudioElement | null;
    this.audio = existing ?? new Audio();
    if (!existing) {
      this.audio.src = src;
    }
    this.audio.loop = true;
    this.audio.preload = 'auto';
    this.audio.autoplay = true;
    this.audio.muted = false;
    this.audio.setAttribute('playsinline', '');
    try {
      this.audio.volume = START_VOLUME;
    } catch {
      // iOS Safari exposes audio.volume as read-only
    }

    if (!this.audio.paused && !this.audio.ended) {
      this.playing = true;
      this.fadeTo(TARGET_VOLUME);
    }

    const { signal } = this.lifecycleAbort;

    this.audio.addEventListener(
      'error',
      () => {
        this.available = false;
        this.playing = false;
        this.emit();
      },
      { signal },
    );

    this.audio.addEventListener(
      'playing',
      () => {
        if (!this.mutedByUser) {
          this.playing = true;
          this.emit();
          this.fadeTo(TARGET_VOLUME);
        }
      },
      { signal },
    );

    this.audio.addEventListener(
      'pause',
      () => {
        if (!this.resumeOnVisible && this.playing) {
          this.playing = false;
          this.emit();
        }
      },
      { signal },
    );

    this.audio.addEventListener(
      'canplay',
      () => {
        if (!this.playing && !this.mutedByUser) {
          void this.tryAutoplay();
        }
      },
      { once: true, signal },
    );

    window.addEventListener(
      'pageshow',
      () => {
        if (!this.playing && !this.mutedByUser) {
          void this.tryAutoplay();
        }
      },
      { signal },
    );

    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) {
          this.resumeOnVisible = this.playing;
          if (this.playing) this.audio.pause();
        } else if (this.resumeOnVisible && !this.mutedByUser) {
          this.resumeOnVisible = false;
          void this.audio.play().catch(() => undefined);
        }
      },
      { signal },
    );
  }

  dispose(): void {
    this.lifecycleAbort.abort();
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.listeners.clear();
  }

  get isPlaying(): boolean {
    return this.playing && !this.audio.paused;
  }

  get isAvailable(): boolean {
    return this.available;
  }

  get isMutedByUser(): boolean {
    return this.mutedByUser;
  }

  get isAwaitingGesture(): boolean {
    return !this.isPlaying && !this.mutedByUser && this.available;
  }

  onChange(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.mutedByUser = false;
    void this.start(true);
    return true;
  }

  tryAutoplay(): Promise<boolean> {
    if (!this.available || this.mutedByUser) return Promise.resolve(false);
    if (this.isPlaying) return Promise.resolve(true);
    return this.playNow();
  }

  start(explicit = false): Promise<boolean> {
    if (!this.available) return Promise.resolve(false);
    if (!explicit && this.mutedByUser) return Promise.resolve(false);
    if (this.isPlaying) return Promise.resolve(true);

    if (explicit) {
      this.mutedByUser = false;
    }

    return this.playNow();
  }

  private playNow(): Promise<boolean> {

    if (!this.audio.paused && !this.audio.ended) {
      this.playing = true;
      this.emit();
      return Promise.resolve(true);
    }

    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    try {
      this.audio.volume = START_VOLUME;
    } catch {
      // iOS Safari exposes audio.volume as read-only
    }

    return this.audio
      .play()
      .then(() => {
        if (this.mutedByUser) {
          this.audio.pause();
          this.playing = false;
          this.emit();
          return false;
        }
        this.playing = true;
        this.emit();
        this.fadeTo(TARGET_VOLUME);
        return true;
      })
      .catch(() => {
        this.playing = false;
        this.emit();
        return false;
      });
  }

  stop(): void {
    this.mutedByUser = true;
    this.resumeOnVisible = false;
    const wasPlaying = this.playing || !this.audio.paused;
    this.playing = false;
    this.emit();
    if (!wasPlaying) return;
    this.fadeTo(0, () => {
      if (!this.playing) this.audio.pause();
    });
  }

  private fadeTo(target: number, done?: () => void): void {
    if (this.fadeTimer !== null) window.clearInterval(this.fadeTimer);
    let from = TARGET_VOLUME;
    try {
      from = this.audio.volume;
    } catch {
      done?.();
      return;
    }
    const t0 = performance.now();
    this.fadeTimer = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / FADE_MS);
      try {
        this.audio.volume = Math.max(0, Math.min(1, from + (target - from) * k));
      } catch {
        // Ignore read-only volume errors on mobile browsers
      }
      if (k >= 1) {
        if (this.fadeTimer !== null) window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
        done?.();
      }
    }, 30);
  }

  private emit(): void {
    const awaiting = this.isAwaitingGesture;
    this.listeners.forEach((fn) => fn(this.isPlaying, this.available, awaiting));
  }
}
