"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { SurahMeta } from "@/lib/quran";
import { bnNum, formatDate } from "@/lib/quran";
import {
  SearchIcon,
  NoteIcon,
  EditIcon,
  TrashIcon,
  PlusIcon,
  BookIcon,
} from "@/components/icons";

export type NoteItem = {
  id: string;
  title: string;
  content: string;
  surahNumber: number | null;
  ayahNumber: number | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  surah: SurahMeta | null;
};

export function NotesClient({ notes }: { notes: NoteItem[] }) {
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        (n.surah?.bengaliName.toLowerCase().includes(q) ?? false)
    );
  }, [notes, query]);

  async function remove(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (res.ok) window.location.reload();
    } finally {
      setDeletingId(null);
    }
  }

  if (notes.length === 0) {
    return (
      <div className="card mt-8 grid place-items-center p-16 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-night-100 text-night-600">
          <NoteIcon className="h-8 w-8" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-night-900">এখনো কোনো নোট নেই</h2>
        <p className="mt-2 max-w-sm text-sm text-night-600">
          প্রথম নোটটি লিখুন — তাফসির, শিক্ষা বা যেকোনো ধারণা। সূরার সঙ্গে যুক্ত
          করলে সহজে খুঁজে পাবেন।
        </p>
        <Link
          href="/notes/new"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-night-800 px-5 py-3 text-sm font-bold text-gold-200 hover:bg-night-700"
        >
          <PlusIcon className="h-4 w-4" /> প্রথম নোট লিখুন
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="relative max-w-md">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="নোট খুঁজুন…"
          className="w-full rounded-xl border border-night-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200"
        />
      </div>
      <p className="mt-3 text-sm text-night-500">{bnNum(filtered.length)}টি নোট</p>

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((n) => (
          <article key={n.id} className="card card-hover flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="line-clamp-2 text-base font-bold text-night-900">
                {n.title}
              </h2>
              <div className="flex shrink-0 items-center gap-1">
                <Link
                  href={`/notes/${n.id}/edit`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-night-400 hover:bg-night-100 hover:text-night-800"
                  title="সম্পাদনা"
                >
                  <EditIcon className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => {
                    if (window.confirm("এই নোট মুছে ফেলবেন?")) remove(n.id);
                  }}
                  disabled={deletingId === n.id}
                  className="grid h-8 w-8 place-items-center rounded-lg text-red-400 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                  title="মুছে ফেলুন"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="mt-2 line-clamp-4 flex-1 whitespace-pre-wrap text-sm leading-relaxed text-night-600">
              {n.content}
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-night-100 pt-3">
              {n.surah ? (
                <Link
                  href={`/surah/${n.surahNumber}${n.ayahNumber ? `#ayah-${n.ayahNumber}` : ""}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-night-100 px-3 py-1 text-xs font-bold text-night-700 hover:bg-night-200"
                >
                  <BookIcon className="h-3.5 w-3.5" />
                  {n.surah.bengaliName}
                  {n.ayahNumber ? ` · আয়াত ${bnNum(n.ayahNumber)}` : ""}
                </Link>
              ) : (
                <span className="text-xs text-night-400">সাধারণ নোট</span>
              )}
              <span className="text-[11px] text-night-400">
                {formatDate(n.updatedAt)}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
