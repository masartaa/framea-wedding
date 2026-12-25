import type { MusicPresetId } from "@/lib/media-utils";

interface SynthNote {
  freq: number;
  duration: number;
  gain: number;
}

const PRESET_PATTERNS: Record<
  Exclude<MusicPresetId, "">,
  {
    wave: OscillatorType;
    stepMs: number;
    notes: ReadonlyArray<SynthNote>;
  }
> = {
  "piano-lembut": {
    wave: "triangle",
    stepMs: 950,
    notes: [
      { freq: 261.63, duration: 1.5, gain: 0.08 }, // C4
      { freq: 329.63, duration: 1.4, gain: 0.07 }, // E4
      { freq: 392.0, duration: 1.6, gain: 0.07 }, // G4
      { freq: 493.88, duration: 1.7, gain: 0.06 }, // B4
      { freq: 440.0, duration: 1.5, gain: 0.07 }, // A4
      { freq: 349.23, duration: 1.4, gain: 0.07 }, // F4
      { freq: 329.63, duration: 1.6, gain: 0.07 }, // E4
      { freq: 293.66, duration: 1.7, gain: 0.07 }, // D4
    ],
  },
  "kotak-musik": {
    wave: "sine",
    stepMs: 680,
    notes: [
      { freq: 523.25, duration: 1.2, gain: 0.06 }, // C5
      { freq: 659.25, duration: 1.1, gain: 0.05 }, // E5
      { freq: 783.99, duration: 1.2, gain: 0.05 }, // G5
      { freq: 659.25, duration: 1.0, gain: 0.05 }, // E5
      { freq: 587.33, duration: 1.2, gain: 0.06 }, // D5
      { freq: 698.46, duration: 1.1, gain: 0.05 }, // F5
      { freq: 659.25, duration: 1.2, gain: 0.05 }, // E5
      { freq: 523.25, duration: 1.4, gain: 0.06 }, // C5
    ],
  },
  "akustik-hangat": {
    wave: "sine",
    stepMs: 1100,
    notes: [
      { freq: 220.0, duration: 1.8, gain: 0.08 }, // A3
      { freq: 329.63, duration: 1.6, gain: 0.06 }, // E4
      { freq: 293.66, duration: 1.8, gain: 0.07 }, // D4
      { freq: 369.99, duration: 1.6, gain: 0.06 }, // F#4
      { freq: 246.94, duration: 1.8, gain: 0.08 }, // B3
      { freq: 392.0, duration: 1.6, gain: 0.06 }, // G4
      { freq: 293.66, duration: 1.8, gain: 0.07 }, // D4
      { freq: 329.63, duration: 1.9, gain: 0.06 }, // E4
    ],
  },
};

export interface PresetSynthController {
  start: () => Promise<boolean>;
  stop: () => void;
  dispose: () => void;
}

// Silent PCM WAV 50 ms (8 kHz, 16-bit mono) untuk mengaktifkan audio playback session di iOS
function createSilentWavBlob(): Blob {
  const dataBytes = 800; // 400 sampel * 2 byte = 50 ms
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const writeStr = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 8000, true);
  view.setUint32(28, 16000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataBytes, true);
  return new Blob([buffer], { type: "audio/wav" });
}

export function createPresetSynth(
  presetId: Exclude<MusicPresetId, "">
): PresetSynthController {
  let audioContext: AudioContext | null = null;
  let unlockAudio: HTMLAudioElement | null = null;
  let unlockUrl: string | null = null;
  let timerId: number | null = null;
  let stepIndex = 0;

  const pattern = PRESET_PATTERNS[presetId];

  const unlockMobileAudioSession = () => {
    const nav = navigator as Navigator & {
      audioSession?: { type: string };
    };
    if (nav.audioSession) {
      try {
        nav.audioSession.type = "playback";
      } catch {
        // Abaikan jika browser menolak perubahan audioSession
      }
    }

    if (!unlockAudio) {
      unlockUrl = URL.createObjectURL(createSilentWavBlob());
      const el = document.createElement("audio");
      el.setAttribute("playsinline", "");
      el.setAttribute("webkit-playsinline", "");
      el.src = unlockUrl;
      unlockAudio = el;
    }

    const playPromise = unlockAudio.play();
    if (playPromise) {
      void playPromise.catch(() => undefined);
    }
  };

  const triggerNote = (ctx: AudioContext, note: SynthNote) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = pattern.wave;
    osc.frequency.setValueAtTime(note.freq, now);

    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(note.gain, now + 0.08);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + note.duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + note.duration + 0.05);
  };

  const stop = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    if (audioContext && audioContext.state === "running") {
      void audioContext.suspend();
    }
  };

  const start = async (): Promise<boolean> => {
    if (typeof window === "undefined") {
      return false;
    }

    const AudioCtxCtor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtxCtor) {
      return false;
    }

    // Harus dijalankan sinkron di dalam user gesture sebelum await pertama
    unlockMobileAudioSession();

    if (!audioContext || audioContext.state === "closed") {
      audioContext = new AudioCtxCtor();
    }

    try {
      const silentBuffer = audioContext.createBuffer(
        1,
        1,
        audioContext.sampleRate
      );
      const silentSource = audioContext.createBufferSource();
      silentSource.buffer = silentBuffer;
      silentSource.connect(audioContext.destination);
      silentSource.start(0);
    } catch {
      // Abaikan jika browser gagal membuat buffer senyap
    }

    // Tangani baik "suspended" maupun state "interrupted" khas iOS Safari
    if ((audioContext.state as string) !== "running") {
      try {
        await audioContext.resume();
      } catch {
        return false;
      }
    }

    if (!audioContext || (audioContext.state as string) !== "running") {
      return false;
    }

    if (timerId !== null) {
      window.clearInterval(timerId);
    }

    const playNext = () => {
      if (!audioContext || audioContext.state !== "running") {
        return;
      }
      const note = pattern.notes[stepIndex % pattern.notes.length];
      if (note) {
        triggerNote(audioContext, note);
      }
      stepIndex += 1;
    };

    playNext();
    timerId = window.setInterval(playNext, pattern.stepMs);
    return true;
  };

  const dispose = () => {
    stop();
    if (audioContext && audioContext.state !== "closed") {
      void audioContext.close();
    }
    audioContext = null;
    if (unlockAudio) {
      unlockAudio.pause();
      unlockAudio.removeAttribute("src");
      unlockAudio = null;
    }
    if (unlockUrl) {
      URL.revokeObjectURL(unlockUrl);
      unlockUrl = null;
    }
  };

  return { start, stop, dispose };
}
