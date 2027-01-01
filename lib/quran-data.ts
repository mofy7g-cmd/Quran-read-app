import "server-only";
import fs from "fs";
import path from "path";
import type { Surah } from "@/lib/quran";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const surahCache = new Map<number, Surah>();

/**
 * Load a full surah (with all ayahs) from disk. Server-only — uses fs.
 */
export function getSurah(number: number): Surah | null {
  if (!Number.isInteger(number) || number < 1 || number > 114) return null;
  const cached = surahCache.get(number);
  if (cached) return cached;
  const file = path.join(DATA_DIR, "surah", `${String(number).padStart(3, "0")}.json`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf-8");
  const surah = JSON.parse(raw) as Surah;
  surahCache.set(number, surah);
  return surah;
}
