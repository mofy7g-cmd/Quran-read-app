"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { audioUrl, getSurahMeta, QARIS, type SurahMeta } from "@/lib/quran";
import { AudioBar } from "@/components/audio-bar";

export type AudioState = {
  surah: SurahMeta | null;
  qariId: string;
  playing: boolean;
  loading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  rate: number;
  autoAdvance: boolean;
  error: string | null;
};

export type AudioActions = {
  playSurah: (surahNumber: number, qariId?: string) => void;
  toggle: () => void;
  seek: (time: number) => void;
  skip: (delta: number) => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  cycleRate: () => void;
  setQari: (id: string) => void;
  setAutoAdvance: (v: boolean) => void;
  close: () => void;
};

const AudioContext = createContext<(AudioState & AudioActions) | null>(null);

const RATES = [0.75, 1, 1.25, 1.5, 2];
const STORAGE_KEY = "noorul-quran-player";

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [surah, setSurah] = useState<SurahMeta | null>(null);
  const [qariId, setQariId] = useState<string>(QARIS[0].id);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.9);
  const [rate, setRate] = useState(1);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const suppressTimeUpdate = useRef(false);

  // refs so event handlers always read fresh values
  const surahRef = useRef<SurahMeta | null>(null);
  const qariRef = useRef(qariId);
  const advanceRef = useRef(autoAdvance);
  useEffect(() => {
    surahRef.current = surah;
  }, [surah]);
  useEffect(() => {
    qariRef.current = qariId;
  }, [qariId]);
  useEffect(() => {
    advanceRef.current = autoAdvance;
  }, [autoAdvance]);

  // Create the single Audio element (with listeners) exactly once.
  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const a = new Audio();
    a.preload = "metadata";
    a.addEventListener("timeupdate", () => {
      if (!suppressTimeUpdate.current) setCurrentTime(a.currentTime);
    });
    a.addEventListener("loadedmetadata", () => {
      setDuration(a.duration || 0);
      setLoading(false);
    });
    a.addEventListener("durationchange", () => setDuration(a.duration || 0));
    a.addEventListener("play", () => setPlaying(true));
    a.addEventListener("pause", () => setPlaying(false));
    a.addEventListener("waiting", () => setLoading(true));
    a.addEventListener("canplay", () => setLoading(false));
    a.addEventListener("playing", () => setLoading(false));
    a.addEventListener("ended", () => {
      setPlaying(false);
      setCurrentTime(0);
      const current = surahRef.current;
      if (current && advanceRef.current && current.number < 114) {
        const nextMeta = getSurahMeta(current.number + 1);
        if (nextMeta) {
          a.src = audioUrl(qariRef.current, nextMeta.number);
          a.load();
          setSurah(nextMeta);
          void a.play().catch(() => setPlaying(false));
        }
      }
    });
    a.addEventListener("error", () => {
      setLoading(false);
      setPlaying(false);
      setError("অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ দেখুন।");
    });
    audioRef.current = a;
    return a;
  }, []);

  // ensure the element exists as soon as the provider mounts
  useEffect(() => {
    ensureAudio();
  }, [ensureAudio]);

  // restore last session
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.qariId && QARIS.some((q) => q.id === saved.qariId))
          setQariId(saved.qariId);
        if (typeof saved.volume === "number") setVolumeState(saved.volume);
        if (typeof saved.rate === "number") setRate(saved.rate);
        if (typeof saved.autoAdvance === "boolean")
          setAutoAdvance(saved.autoAdvance);
      }
    } catch {
      /* ignore */
    }
  }, []);

  // persist preferences
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ qariId, volume, rate, autoAdvance })
      );
    } catch {
      /* ignore */
    }
  }, [qariId, volume, rate, autoAdvance]);

  // keep audio element props in sync
  useEffect(() => {
    const a = audioRef.current;
    if (a) {
      a.volume = volume;
      a.playbackRate = rate;
    }
  }, [volume, rate]);

  const playSurah = useCallback(
    (surahNumber: number, newQariId?: string) => {
      const meta = getSurahMeta(surahNumber);
      if (!meta) return;
      const a = ensureAudio();
      const useQari = newQariId ?? qariRef.current;
      if (newQariId) {
        setQariId(newQariId);
        qariRef.current = newQariId;
      }
      setError(null);
      setCurrentTime(0);
      setDuration(0);
      setLoading(true);
      setSurah(meta);
      suppressTimeUpdate.current = false;
      a.volume = volume;
      a.playbackRate = rate;
      a.src = audioUrl(useQari, meta.number);
      a.load();
      void a.play().catch(() => {
        setPlaying(false);
        setLoading(false);
      });
    },
    [ensureAudio, volume, rate]
  );

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a || !surahRef.current) return;
    if (a.paused) {
      setError(null);
      void a.play().catch(() => setError("অডিও চলানো যায়নি। আবার চেষ্টা করুন।"));
    } else {
      a.pause();
    }
  }, []);

  const seek = useCallback((time: number) => {
    const a = audioRef.current;
    if (!a) return;
    suppressTimeUpdate.current = true;
    a.currentTime = time;
    setCurrentTime(time);
    window.setTimeout(() => {
      suppressTimeUpdate.current = false;
    }, 150);
  }, []);

  const skip = useCallback(
    (delta: number) => {
      const a = audioRef.current;
      if (!a) return;
      seek(Math.min(Math.max(0, a.currentTime + delta), a.duration || 0));
    },
    [seek]
  );

  const next = useCallback(() => {
    const current = surahRef.current;
    if (!current) return;
    playSurah(Math.min(114, current.number + 1));
  }, [playSurah]);

  const prev = useCallback(() => {
    const a = audioRef.current;
    if (a && a.currentTime > 4) {
      seek(0);
      return;
    }
    const current = surahRef.current;
    if (!current) return;
    playSurah(Math.max(1, current.number - 1));
  }, [playSurah, seek]);

  const setVolume = useCallback((v: number) => setVolumeState(v), []);

  const cycleRate = useCallback(() => {
    setRate((r) => {
      const idx = RATES.indexOf(r);
      return RATES[(idx + 1) % RATES.length];
    });
  }, []);

  const setQari = useCallback(
    (id: string) => {
      setQariId(id);
      qariRef.current = id;
      const current = surahRef.current;
      if (current) playSurah(current.number, id);
    },
    [playSurah]
  );

  const close = useCallback(() => {
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    setSurah(null);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  const value = useMemo(
    () => ({
      surah,
      qariId,
      playing,
      loading,
      currentTime,
      duration,
      volume,
      rate,
      autoAdvance,
      error,
      playSurah,
      toggle,
      seek,
      skip,
      next,
      prev,
      setVolume,
      cycleRate,
      setQari,
      setAutoAdvance,
      close,
    }),
    [
      surah, qariId, playing, loading, currentTime, duration, volume, rate,
      autoAdvance, error, playSurah, toggle, seek, skip, next, prev, setVolume,
      cycleRate, setQari, close,
    ]
  );

  return (
    <AudioContext.Provider value={value}>
      {children}
      <AudioBar />
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error("useAudio must be used within AudioProvider");
  return ctx;
}
