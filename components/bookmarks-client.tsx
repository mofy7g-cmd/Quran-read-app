"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { SurahMeta } from "@/lib/quran";
import { bnNum, formatDate } from "@/lib/quran";
import { cn } from "@/lib/utils";
import {
  SearchIcon,
  BookmarkIcon,
  EditIcon,
  TrashIcon,
  CheckIcon,
  CloseIcon,
  ArrowLeftIcon,
} from "@/components/icons";

export type BookmarkItem = {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  note: string | null;
  createdAt: Date | string;
  surah: SurahMeta;
  arabic: string;
  bengali: string;
};

export function BookmarksClient({ bookmarks }: { bookmarks: BookmarkItem[] }) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState(bookmarks);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (b) =>
        b.surah.bengaliName.toLowerCase().includes(q) ||
        b.surah.englishName.toLowerCase().includes(q) ||
        String(b.surahNumber) === q ||
        String(b.ayahNumber) === q ||
        (b.note ?? "").toLowerCase().includes(q)
    );
  }, [items, query]);

  function startEdit(b: BookmarkItem) {
    setEditingId(b.id);
    setEditText(b.note ?? "");
  }

  async function saveEdit(b: BookmarkItem) {
    setSavingId(b.id);
    try {
      const res = await fetch(`/api/bookmarks/${b.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: editText.trim() || null }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((x) => (x.id === b.id ? { ...x, note: editText.trim() || null } : x))
        );
        setEditingId(null);
      }
    } finally {
      setSavingId(null);
    }
  }

  async function remove(b: BookmarkItem) {
    setDeletingId(b.id);
    try {
      const res = await fetch(`/api/bookmarks/${b.id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((x) => x.id !== b.id));
      }
    } finally {
      setDeletingId(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="card mt-8 grid place-items-center p-16 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-100 text-gold-700">
          <BookmarkIcon className="h-8 w-8" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-night-900">এখনো কোনো বুকমার্ক নেই</h2>
        <p className="mt-2 max-w-sm text-sm text-night-600">
          যেকোনো সূরা খুলে আয়াতের পাশের বুকমার্ক আইকনে চাপ দিন — এখানে পাবেন।
        </p>
        <Link
          href="/surahs"
          className="mt-6 rounded-xl bg-night-800 px-5 py-3 text-sm font-bold text-gold-200 hover:bg-night-700"
        >
          সূরাসমূহ দেখুন
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="সূরা, আয়াত বা নোট দিয়ে খুঁজুন…"
          className="w-full rounded-xl border border-night-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200"
        />
      </div>
      <p className="mt-3 text-sm text-night-500">{bnNum(filtered.length)}টি বুকমার্ক</p>

      <div className="mt-4 space-y-4">
        {filtered.map((b) => (
          <article key={b.id} className="card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-night-100 bg-night-50/60 px-5 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-night-800 text-sm font-bold text-gold-200">
                  {bnNum(b.surahNumber)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-night-900">
                    সূরা {b.surah.bengaliName}
                    <span className="ml-2 font-normal text-night-500">{b.surah.englishName}</span>
                  </p>
                  <p className="text-xs text-night-500">
                    আয়াত {bnNum(b.ayahNumber)} · {formatDate(b.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Link
                  href={`/surah/${b.surahNumber}#ayah-${b.ayahNumber}`}
                  className="rounded-lg px-3 py-1.5 text-xs font-bold text-night-700 hover:bg-night-100"
                >
                  দেখুন
                </Link>
                <button
                  onClick={() => (editingId === b.id ? setEditingId(null) : startEdit(b))}
                  className="grid h-8 w-8 place-items-center rounded-lg text-night-500 hover:bg-night-100 hover:text-night-800"
                  title="নোট সম্পাদনা"
                >
                  <EditIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm("এই বুকমার্ক মুছে ফেলবেন?")) remove(b);
                  }}
                  disabled={deletingId === b.id}
                  className="grid h-8 w-8 place-items-center rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                  title="মুছে ফেলুন"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="px-5 py-4">
              <p className="quran-text text-2xl leading-relaxed text-night-900" dir="rtl">
                {b.arabic}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-night-600">{b.bengali}</p>

              <div className="mt-4 border-t border-night-100 pt-3">
                {editingId === b.id ? (
                  <div>
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={3}
                      autoFocus
                      placeholder="এই আয়াতে আপনার নোট লিখুন…"
                      className="w-full resize-none rounded-xl border border-gold-300 bg-gold-100/30 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-gold-200"
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-night-500 hover:bg-night-100"
                      >
                        <CloseIcon className="h-3.5 w-3.5" /> বাতিল
                      </button>
                      <button
                        onClick={() => saveEdit(b)}
                        disabled={savingId === b.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-night-800 px-3 py-1.5 text-xs font-bold text-gold-200 hover:bg-night-700 disabled:opacity-50"
                      >
                        <CheckIcon className="h-3.5 w-3.5" /> সংরক্ষণ
                      </button>
                    </div>
                  </div>
                ) : b.note ? (
                  <div className="rounded-xl border border-gold-200 bg-gold-100/40 px-4 py-3">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gold-700">
                      নোট
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-night-800">
                      {b.note}
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => startEdit(b)}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-semibold text-night-400",
                      "hover:text-gold-700"
                    )}
                  >
                    <EditIcon className="h-3.5 w-3.5" /> নোট যুক্ত করুন
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <Link
        href="/surahs"
        className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-night-600 hover:text-gold-700"
      >
        <ArrowLeftIcon className="h-4 w-4" /> আরও আয়াত বুকমার্ক করুন
      </Link>
    </div>
  );
}
