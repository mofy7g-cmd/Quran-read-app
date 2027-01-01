import surahsIndexData from "@/data/surahs.json";

export type Ayah = {
  n: number;
  ar: string;
  bn: string;
  juz: number;
  page: number;
  sajda: boolean;
};

export type Surah = {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: "meccan" | "medinan";
  bengaliName: string;
  ayahCount: number;
  pageStart: number;
  pageEnd: number;
  juzStart: number;
  juzEnd: number;
  hasBasmala: boolean;
  ayahs: Ayah[];
};

export type SurahMeta = Omit<Surah, "ayahs">;

export type Qari = {
  id: string;
  name: string;
  bengaliName: string;
  style: string;
};

export const QARIS: Qari[] = [
  {
    id: "ar.alafasy",
    name: "Mishary Rashid Alafasy",
    bengaliName: "মিশারি রশিদ আল-আফাসি",
    style: "মুরাত্তাল",
  },
  {
    id: "ar.abdulbasitmurattal",
    name: "Abdul Basit Abdus Samad",
    bengaliName: "আব্দুল বাসিত আব্দুস সামাদ",
    style: "মুরাত্তাল",
  },
  {
    id: "ar.abdullahbasfar",
    name: "Abdullah Basfar",
    bengaliName: "আব্দুল্লাহ বাসফার",
    style: "মুজাওয়াদ",
  },
];

export function audioUrl(qariId: string, surahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio-surah/128/${qariId}/${surahNumber}.mp3`;
}

// Static index — safe for both client and server (bundled JSON, no fs).
const INDEX = surahsIndexData as unknown as SurahMeta[];

export function getSurahIndex(): SurahMeta[] {
  return INDEX;
}

export function getSurahMeta(number: number): SurahMeta | null {
  return INDEX.find((s) => s.number === number) ?? null;
}

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function bnNum(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);
}

export function arNum(value: number | string): string {
  return String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
}

export function formatDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
