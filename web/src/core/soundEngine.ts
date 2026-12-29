class SoundEngine {
  private ctx: AudioContext | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Map<string, Promise<AudioBuffer | null>>();
  private windSource: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  public activeUtterance: SpeechSynthesisUtterance | null = null;
  public muted = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      });
    }
  }

  private preloaded = false;

  preload(): void {
    if (this.preloaded || typeof window === 'undefined') return;
    this.preloaded = true;
    const ctx = this.ensureContext();
    if (!ctx) return;
    for (let i = 1; i <= 6; i++) {
      void this.loadBuffer(`brush_${i}`);
    }
    void this.loadBuffer('paper');
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private async loadBuffer(name: string): Promise<AudioBuffer | null> {
    if (this.buffers.has(name)) return this.buffers.get(name)!;
    if (this.loading.has(name)) return this.loading.get(name)!;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = fetch(`${import.meta.env.BASE_URL}assets/sounds/${name}.wav`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('404'))))
      .then((arr) => ctx.decodeAudioData(arr))
      .then((buf) => {
        this.buffers.set(name, buf);
        return buf;
      })
      .catch(() => null);

    this.loading.set(name, promise);
    return promise;
  }

  async playBrush(): Promise<void> {
    if (this.muted) return;
    const idx = Math.floor(Math.random() * 6) + 1;
    await this.playOneShot(`brush_${idx}`, 0.42, 0.92 + Math.random() * 0.16);
  }

  async playPaper(): Promise<void> {
    if (this.muted) return;
    await this.playOneShot('paper', 0.35, 0.96 + Math.random() * 0.08);
  }

  private async playOneShot(
    name: string,
    volume: number,
    playbackRate: number,
  ): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const buf = await this.loadBuffer(name);
    if (!buf) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = playbackRate;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  async startWind(): Promise<void> {
    if (this.muted || this.windSource) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const buf = await this.loadBuffer('wind');
    if (!buf || this.windSource) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 1.2);

    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.windSource = src;
    this.windGain = gain;
  }

  stopWind(): void {
    if (this.windSource && this.ctx && this.windGain) {
      const now = this.ctx.currentTime;
      try {
        this.windGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        this.windSource.stop(now + 0.45);
      } catch {
        // Ignore if already stopped
      }
    }
    this.windSource = null;
    this.windGain = null;
  }

  private pickVoice(
    langPrefix: string,
    preferredNames: string[],
  ): SpeechSynthesisVoice | undefined {
    const voices =
      this.cachedVoices.length > 0
        ? this.cachedVoices
        : window.speechSynthesis.getVoices();
    const matching = voices.filter((v) =>
      v.lang.toLowerCase().startsWith(langPrefix.toLowerCase()),
    );

    // Prefer smooth local/native voices over choppy network-streamed voices
    const sorted = [...matching].sort((a, b) =>
      a.localService === b.localService ? 0 : a.localService ? -1 : 1,
    );

    for (const name of preferredNames) {
      const found = sorted.find((v) =>
        v.name.toLowerCase().includes(name.toLowerCase()),
      );
      if (found) return found;
    }
    const maleOrNovelty =
      /\b(male|aaron|albert|alex|arthur|daniel|eddy|fred|grandpa|hattori|jacques|jester|junior|otoya|ralph|reed|rishi|rocko|thomas|zarvox|whisper|wobble|boing|bubbles|bad news|good news|bahh|bells|cellos|organ|superstar|trinoids)\b/i;
    return (
      sorted.find((v) => !maleOrNovelty.test(v.name)) ?? sorted[0]
    );
  }

  private speakWithReadyVoices(buildUtterance: () => SpeechSynthesisUtterance): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    this.cachedVoices = window.speechSynthesis.getVoices();
    const utter = buildUtterance();
    this.activeUtterance = utter;

    // Fallback: if the selected voice fails, retry with default OS voice
    utter.onerror = () => {
      if (utter.voice) {
        const fallback = new SpeechSynthesisUtterance(utter.text);
        fallback.lang = utter.lang;
        fallback.rate = utter.rate;
        fallback.pitch = utter.pitch;
        this.activeUtterance = fallback;
        window.speechSynthesis.speak(fallback);
      }
    };

    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utter);
  }

  speakJapanese(text: string): void {
    this.speakWithReadyVoices(() => {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ja-JP';
      utter.rate = 0.96;
      utter.pitch = 1.02;
      const jaVoice = this.pickVoice('ja', [
        'Kyoko',
        'O-Ren',
        'Nanami',
        'Haruka',
        'Sayaka',
        'Google 日本語',
      ]);
      if (jaVoice) utter.voice = jaVoice;
      return utter;
    });
  }

  speakStory(text: string): void {
    this.speakWithReadyVoices(() => {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 1.0;
      utter.pitch = 1.02;
      const enVoice = this.pickVoice('en', [
        'Ava',
        'Samantha',
        'Allison',
        'Karen',
        'Victoria',
        'Serena',
        'Kathy',
        'Nicky',
        'Shelley',
        'Aria',
        'Jenny',
        'Google US English',
      ]);
      if (enVoice) utter.voice = enVoice;
      return utter;
    });
  }
}

export const soundEngine = new SoundEngine();
