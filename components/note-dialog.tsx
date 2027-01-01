"use client";

import { useEffect, useState } from "react";
import type { Ayah, SurahMeta } from "@/lib/quran";
import { bnNum } from "@/lib/quran";
import { CloseIcon, NoteIcon } from "@/components/icons";

export function NoteDialog({
  ayah,
  surah,
  onClose,
}: {
  ayah: Ayah | null;
  surah: SurahMeta;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ayah) {
      setTitle(`সূরা ${surah.bengaliName} — আয়াত ${bnNum(ayah.n)}`);
      setContent("");
      setError(null);
      setSaving(false);
    }
  }, [ayah, surah.bengaliName]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (ayah) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [ayah, onClose]);

  if (!ayah) return null;

  async function save() {
    if (!ayah) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          surahNumber: surah.number,
          ayahNumber: ayah.n,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "সংরক্ষণ করা যায়নি।");
        setSaving(false);
        return;
      }
      onClose();
      window.dispatchEvent(new CustomEvent("noorul:note-saved"));
    } catch {
      setError("নেটওয়ার্ক ত্রুটি। আবার চেষ্টা করুন।");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <div className="absolute inset-0 bg-night-950/60 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-fade-up relative w-full max-w-lg overflow-hidden rounded-2xl border border-night-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-night-100 bg-night-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-night-800 text-gold-300">
              <NoteIcon className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-night-900">আয়াতে নোট যুক্ত করুন</h3>
              <p className="text-xs text-night-500">
                সূরা {surah.bengaliName} · আয়াত {bnNum(ayah.n)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-night-400 hover:bg-night-100 hover:text-night-700"
            aria-label="বন্ধ"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-xl border border-gold-200 bg-gold-100/50 p-3">
            <p className="quran-text text-xl leading-relaxed text-night-900" dir="rtl">
              {ayah.ar}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-night-700">{ayah.bn}</p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-night-600">
              শিরোনাম
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-night-200 bg-night-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-gold-400 focus:bg-white"
              placeholder="নোটের শিরোনাম"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-night-600">
              নোট / তাফসির / শিক্ষা
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={5}
              className="w-full resize-none rounded-xl border border-night-200 bg-night-50 px-3.5 py-2.5 text-sm leading-relaxed outline-none transition focus:border-gold-400 focus:bg-white"
              placeholder="এই আয়াত সম্পর্কে আপনার ধারণা, তাফসির বা শিক্ষা লিখুন…"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={onClose}
              className="rounded-xl border border-night-200 px-4 py-2.5 text-sm font-semibold text-night-600 hover:bg-night-50"
            >
              বাতিল
            </button>
            <button
              onClick={save}
              disabled={saving || content.trim().length < 2}
              className="rounded-xl bg-gradient-to-br from-night-700 to-night-900 px-5 py-2.5 text-sm font-bold text-gold-200 shadow-md transition hover:from-night-600 hover:to-night-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "সংরক্ষণ হচ্ছে…" : "নোট সংরক্ষণ"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
