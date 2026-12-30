export function cleanEnglishForSpeech(text: string): string {
  return text
    .replace(/[\u3000-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uff00-\uffef]+/g, '')
    .replace(/\(\s*[,:;·/\-]*\s*\)/g, '')
    .replace(/\s+([,.:;!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Map<string, Promise<AudioBuffer | null>>();
  private ttsBuffers = new Map<string, AudioBuffer>();
  private ttsLoading = new Map<string, Promise<AudioBuffer | null>>();
  private activeSpeechSource: AudioBufferSourceNode | null = null;
  private speechRequestId = 0;
  private windSource: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  public activeUtterance: SpeechSynthesisUtterance | null = null;
  public muted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        const ctx = this.ensureContext();
        if (ctx && ctx.state === 'suspended') {
          void ctx.resume();
        }
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('touchstart', unlock, true);
        window.removeEventListener('keydown', unlock, true);
      };
      window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
      window.addEventListener('touchstart', unlock, { capture: true, passive: true });
      window.addEventListener('keydown', unlock, { capture: true, passive: true });

      if ('speechSynthesis' in window) {
        this.cachedVoices = window.speechSynthesis.getVoices();
        window.speechSynthesis.addEventListener?.('voiceschanged', () => {
          this.cachedVoices = window.speechSynthesis.getVoices();
        });
      }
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
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume failure
      }
    }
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

    const qualityScore = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      if (n.includes('premium') || n.includes('natural') || n.includes('neural')) return 4;
      if (n.includes('enhanced') || n.includes('siri') || n.includes('google')) return 3;
      if (v.localService) return 2;
      return 1;
    };

    const sorted = [...matching].sort((a, b) => qualityScore(b) - qualityScore(a));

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

  private speakNativeIOS(text: string, lang: string, rate: number): boolean {
    if (typeof window === 'undefined') return false;
    const webkit = (
      window as unknown as {
        webkit?: {
          messageHandlers?: {
            musakuiSpeech?: { postMessage: (msg: unknown) => void };
          };
        };
      }
    ).webkit;
    const handler = webkit?.messageHandlers?.musakuiSpeech;
    if (!handler) return false;
    handler.postMessage({ text, lang, rate });
    return true;
  }

  private stopActiveSpeech(): void {
    if (this.activeSpeechSource) {
      try {
        this.activeSpeechSource.stop();
      } catch {
        // Ignore if already stopped
      }
      this.activeSpeechSource = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    }
  }

  private getTtsEndpoint(): string {
    if (typeof window === 'undefined') return '/api/tts';
    const isCapacitor =
      window.location.protocol === 'capacitor:' ||
      Boolean(
        (
          window as unknown as {
            webkit?: { messageHandlers?: { musakuiSpeech?: unknown } };
          }
        ).webkit?.messageHandlers?.musakuiSpeech,
      );
    return isCapacitor ? 'https://musakui.vercel.app/api/tts' : '/api/tts';
  }

  private loadNeuralTTS(clean: string, lang: 'ja-JP' | 'en-US'): Promise<AudioBuffer | null> {
    const cacheKey = `${lang}:${clean}`;
    const existing = this.ttsBuffers.get(cacheKey);
    if (existing) return Promise.resolve(existing);
    const inFlight = this.ttsLoading.get(cacheKey);
    if (inFlight) return inFlight;

    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    const promise = (async () => {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 4500);
        const url = `${this.getTtsEndpoint()}?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(clean)}`;
        const res = await fetch(url, { signal: controller.signal });
        window.clearTimeout(timer);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const buf = await ctx.decodeAudioData(arr);
        this.ttsBuffers.set(cacheKey, buf);
        return buf;
      } catch {
        return null;
      } finally {
        this.ttsLoading.delete(cacheKey);
      }
    })();

    this.ttsLoading.set(cacheKey, promise);
    return promise;
  }

  preloadStory(text: string): void {
    const clean = cleanEnglishForSpeech(text);
    if (clean) void this.loadNeuralTTS(clean, 'en-US');
  }

  preloadJapanese(text: string): void {
    const clean = text.trim();
    if (clean) void this.loadNeuralTTS(clean, 'ja-JP');
  }

  private async playNeuralTTS(text: string, lang: 'ja-JP' | 'en-US'): Promise<boolean> {
    const clean = lang === 'en-US' ? cleanEnglishForSpeech(text) : text.trim();
    if (!clean) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    const reqId = ++this.speechRequestId;
    this.stopActiveSpeech();

    try {
      const buf = await this.loadNeuralTTS(clean, lang);
      if (!buf || reqId !== this.speechRequestId) return Boolean(buf);
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (reqId !== this.speechRequestId) return true;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = 1.0;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.onended = () => {
        if (this.activeSpeechSource === src) {
          this.activeSpeechSource = null;
        }
      };
      this.activeSpeechSource = src;
      src.start();
      return true;
    } catch {
      return false;
    }
  }

  private speakFallbackJapanese(text: string): void {
    if (this.speakNativeIOS(text, 'ja-JP', 0.5)) return;
    this.speakWithReadyVoices(() => {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ja-JP';
      utter.rate = 0.96;
      utter.pitch = 1.0;
      const jaVoice = this.pickVoice('ja', [
        'Nanami',
        'O-Ren',
        'Kyoko',
        'Haruka',
        'Sayaka',
        'Google 日本語',
      ]);
      if (jaVoice) utter.voice = jaVoice;
      return utter;
    });
  }

  private speakFallbackStory(text: string): void {
    const clean = cleanEnglishForSpeech(text);
    if (!clean) return;
    if (this.speakNativeIOS(clean, 'en-US', 0.51)) return;
    this.speakWithReadyVoices(() => {
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'en-US';
      utter.rate = 1.0;
      utter.pitch = 1.0;
      const enVoice = this.pickVoice('en', [
        'Ava',
        'Zoe',
        'Samantha',
        'Allison',
        'Karen',
        'Victoria',
        'Serena',
        'Aria',
        'Jenny',
        'Google US English',
      ]);
      if (enVoice) utter.voice = enVoice;
      return utter;
    });
  }

  speakJapanese(text: string): void {
    if (this.muted) return;
    const reqId = this.speechRequestId + 1;
    void this.playNeuralTTS(text, 'ja-JP').then((ok) => {
      if (!ok && reqId === this.speechRequestId) {
        this.speakFallbackJapanese(text);
      }
    });
  }

  speakStory(text: string): void {
    if (this.muted) return;
    const reqId = this.speechRequestId + 1;
    void this.playNeuralTTS(text, 'en-US').then((ok) => {
      if (!ok && reqId === this.speechRequestId) {
        this.speakFallbackStory(text);
      }
    });
  }
}

export const soundEngine = new SoundEngine();
