"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { bnNum } from "@/lib/quran";
import { ArrowLeftIcon, BookIcon, CheckIcon } from "@/components/icons";

export type SurahOption = { number: number; bengaliName: string };

export function NoteForm({
  mode,
  note,
  surahOptions,
}: {
  mode: "new" | "edit";
  note?: {
    id: string;
    title: string;
    content: string;
    surahNumber: number | null;
    ayahNumber: number | null;
  };
  surahOptions: SurahOption[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [surahNumber, setSurahNumber] = useState(
    note?.surahNumber ? String(note.surahNumber) : ""
  );
  const [ayahNumber, setAyahNumber] = useState(
    note?.ayahNumber ? String(note.ayahNumber) : ""
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const payload = {
      title,
      content,
      surahNumber: surahNumber ? Number(surahNumber) : null,
      ayahNumber: ayahNumber ? Number(ayahNumber) : null,
    };
    try {
      const res = await fetch(
        mode === "edit" ? `/api/notes/${note?.id}` : "/api/notes",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "সংরক্ষণ করা যায়নি।");
        setSaving(false);
        return;
      }
      router.push("/notes");
      router.refresh();
    } catch {
      setError("নেটওয়ার্ক ত্রুটি। আবার চেষ্টা করুন।");
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/notes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-night-600 hover:text-gold-700"
      >
        <ArrowLeftIcon className="h-4 w-4" /> সব নোট
      </Link>

      <h1 className="mt-4 text-3xl font-bold text-night-900">
        {mode === "edit" ? "নোট সম্পাদনা" : "নতুন নোট"}
      </h1>
      <p className="mt-2 text-night-600">
        {mode === "edit"
          ? "পরিবর্তনগুলো সংরক্ষণ করুন।"
          : "তাফসির, শিক্ষা বা যেকোনো ধারণা লিখুন।"}
      </p>

      <form onSubmit={submit} className="card mt-8 space-y-6 p-6 sm:p-8">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-night-700">
            শিরোনাম <span className="text-red-500">*</span>
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={2}
            placeholder="যেমন: আয়াতুল কুরসীর তাফসির"
            className="w-full rounded-xl border border-night-200 bg-night-50 px-4 py-3 text-sm outline-none transition focus:border-gold-400 focus:bg-white focus:ring-2 focus:ring-gold-200"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-night-700">
            নোট / বিষয়বস্তু <span className="text-red-500">*</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            minLength={2}
            rows={10}
            placeholder="এখানে আপনার ধারণা, তাফসির, শিক্ষা বা প্রশ্ন লিখুন…"
            className="w-full resize-y rounded-xl border border-night-200 bg-night-50 px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-gold-400 focus:bg-white focus:ring-2 focus:ring-gold-200"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-night-700">
              সূরা (ঐচ্ছিক)
            </label>
            <div className="relative">
              <BookIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
              <select
                value={surahNumber}
                onChange={(e) => {
                  setSurahNumber(e.target.value);
                  setAyahNumber("");
                }}
                className="w-full appearance-none rounded-xl border border-night-200 bg-night-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-gold-400 focus:bg-white"
              >
                <option value="">— সূরা নির্বাচন করুন না —</option>
                {surahOptions.map((s) => (
                  <option key={s.number} value={s.number}>
                    {bnNum(s.number)}. {s.bengaliName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-night-700">
              আয়াত নম্বর (ঐচ্ছিক)
            </label>
            <input
              type="number"
              min={1}
              value={ayahNumber}
              onChange={(e) => setAyahNumber(e.target.value)}
              disabled={!surahNumber}
              placeholder={surahNumber ? "যেমন: 255" : "আগে সূরা বাছুন"}
              className="w-full rounded-xl border border-night-200 bg-night-50 px-4 py-3 text-sm outline-none transition focus:border-gold-400 focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-night-100 pt-5">
          <Link
            href="/notes"
            className="rounded-xl border border-night-200 px-5 py-3 text-sm font-semibold text-night-600 hover:bg-night-50"
          >
            বাতিল
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-night-800 to-night-950 px-6 py-3 text-sm font-bold text-gold-200 shadow-lg shadow-night-900/20 transition hover:from-night-700 hover:to-night-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckIcon className="h-4 w-4" />
            {saving ? "সংরক্ষণ হচ্ছে…" : mode === "edit" ? "পরিবর্তন সংরক্ষণ" : "নোট সংরক্ষণ"}
          </button>
        </div>
      </form>
    </div>
  );
}
