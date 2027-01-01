import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { readingProgress } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSurahIndex, getSurahMeta, bnNum } from "@/lib/quran";
import { SurahCard } from "@/components/surah-card";
import {
  BookIcon,
  HeadphonesIcon,
  BookmarkIcon,
  NoteIcon,
  SparkIcon,
  ArrowRightIcon,
  GlobeIcon,
  ClockIcon,
} from "@/components/icons";

const FEATURES = [
  {
    icon: BookIcon,
    title: "আরবি লিপি",
    desc: "উত্তম আরবি টাইপোগ্রাফিতে মূল কুরআনের পাঠ, হিজাব ও সাজদার টিকা সহ।",
  },
  {
    icon: GlobeIcon,
    title: "বাংলা অনুবাদ",
    desc: "মুহিউদ্দীন খানের বিখ্যাত বাংলা অনুবাদ প্রতিটি আয়াতের সঙ্গে।",
  },
  {
    icon: HeadphonesIcon,
    title: "মুখতাব বাক্য",
    desc: "আল-আফাসি, আব্দুল বাসিত ও আব্দুল্লাহ বাসফারের তিলাওয়াত শুনুন।",
  },
  {
    icon: BookmarkIcon,
    title: "বুকমার্ক",
    desc: "পছন্দের আয়াত বুকমার্ক করুন, নিজের নোট যুক্ত করুন এবং এক ক্লিকে ফিরুন।",
  },
  {
    icon: NoteIcon,
    title: "স্টাডি নোট",
    desc: "তাফসির, শিক্ষা ও প্রশ্ন — আপনার অধ্যয়নের নোট সংরক্ষণ ও ব্যবস্থাপনা করুন।",
  },
  {
    icon: ClockIcon,
    title: "পড়ার অগ্রগতি",
    desc: "কোন সূরার কোন আয়াত পর্যন্ত পড়েছেন তার হিসাব রাখুন, ড্যাশবোর্ডে দেখুন।",
  },
];

export default async function HomePage() {
  const user = await getSessionUser();
  const index = getSurahIndex();

  let continueSurah = null as ReturnType<typeof getSurahMeta>;
  let continueProgress = 0;
  if (user) {
    const [last] = await db
      .select()
      .from(readingProgress)
      .where(eq(readingProgress.userId, user.id))
      .orderBy(desc(readingProgress.updatedAt))
      .limit(1);
    if (last) {
      continueSurah = getSurahMeta(last.surahNumber);
      continueProgress = last.completed
        ? 100
        : Math.round((last.lastAyahNumber / (continueSurah?.ayahCount ?? 1)) * 100);
    }
  }

  const featured = [1, 2, 36, 112, 113, 114, 55, 99];
  const lastTen = index.slice(-10);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-night-950 text-white">
        <div className="pattern-islamic-light absolute inset-0 opacity-[0.06]" />
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-night-700/40 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-gold-600/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:pb-24 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold text-gold-200">
                <SparkIcon className="h-3.5 w-3.5" />
                বাংলা ভাষীর মুসলিমদের জন্য
              </span>
              <p className="quran-text mt-6 text-5xl leading-tight text-gold-300 sm:text-6xl" dir="rtl">
                الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ
              </p>
              <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">
                কুরআন পড়ুন,
                <span className="block bg-gradient-to-r from-gold-200 via-gold-400 to-gold-200 bg-clip-text text-transparent">
                  বুঝুন, হেফাজত রাখুন
                </span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-night-200">
                ১১৪টি সূরার আরবি পাঠ, বাংলা অনুবাদ, মুখতাব বাক্য, বুকমার্ক ও
                স্টাডি নোট — সবকিছু এক জায়গায়। আপনার পছন্দের বাক্যশিল্পী শুনুন
                এবং পড়ার অগ্রগতি রাখুন।
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/surahs"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 px-6 py-3.5 text-sm font-bold text-night-950 shadow-lg shadow-gold-900/30 transition hover:from-gold-200 hover:to-gold-400"
                >
                  <BookIcon className="h-4 w-4" />
                  পড়া শুরু করুন
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/surah/1"
                  className="inline-flex items-center gap-2 rounded-xl border border-night-600 bg-night-900/60 px-6 py-3.5 text-sm font-semibold text-night-100 transition hover:border-gold-500/60 hover:text-gold-200"
                >
                  <HeadphonesIcon className="h-4 w-4" />
                  সূরা ফাতিহা শুনুন
                </Link>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-4 gap-4 border-t border-night-800 pt-6">
                {[
                  ["১১৪", "সূরা"],
                  ["৬,২৩৬", "আয়াত"],
                  ["৩০", "জুজ"],
                  ["৩", "বাক্যশিল্পী"],
                ].map(([v, l]) => (
                  <div key={l}>
                    <dt className="text-2xl font-bold text-gold-300">{v}</dt>
                    <dd className="text-xs text-night-300">{l}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* hero visual */}
            <div className="relative hidden lg:block">
              <div className="relative mx-auto aspect-square max-w-md">
                <div className="absolute inset-0 rounded-full border border-gold-500/20" />
                <div className="absolute inset-6 rounded-full border border-gold-500/30" />
                <div className="animate-spin-slow absolute inset-0">
                  <svg viewBox="0 0 100 100" className="h-full w-full text-gold-500/40">
                    <defs>
                      <path id="circlePath" d="M50,50 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" />
                    </defs>
                    <text className="quran-text" fontSize="7" fill="currentColor">
                      <textPath href="#circlePath">
                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ • الْقُرْآنُ الْكَرِيمُ • نُورٌ عَلَىٰ نُورٍ •
                      </textPath>
                    </text>
                  </svg>
                </div>
                <div className="absolute inset-12 grid place-items-center rounded-full bg-gradient-to-br from-night-800 to-night-950 shadow-2xl shadow-black/50 ring-1 ring-gold-500/30">
                  <div className="text-center">
                    <p className="quran-text text-6xl text-gold-300" dir="rtl">
                      ﷽
                    </p>
                    <p className="mt-2 text-sm font-semibold tracking-wide text-night-200">
                      বিসমিল্লাহির রাহমানির রাহীম
                    </p>
                  </div>
                </div>
                <div className="absolute -left-4 top-10 rounded-xl border border-night-700 bg-night-900/90 px-4 py-3 shadow-xl backdrop-blur">
                  <p className="text-[11px] text-night-300">এখন পড়ছেন</p>
                  <p className="text-sm font-bold text-gold-200">সূরা ফাতিহা</p>
                </div>
                <div className="absolute -right-2 bottom-12 rounded-xl border border-night-700 bg-night-900/90 px-4 py-3 shadow-xl backdrop-blur">
                  <p className="text-[11px] text-night-300">বুকমার্ক</p>
                  <p className="text-sm font-bold text-gold-200">আয়াত ২:২৫৫ · আয়তুল কুরসী</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTINUE READING */}
      {user && continueSurah && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="card -mt-8 relative z-10 flex flex-col items-start justify-between gap-4 border-gold-300 bg-gradient-to-r from-night-900 to-night-800 p-6 text-white sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                পড়া চালিয়ে যান
              </p>
              <p className="mt-1 text-lg font-bold">
                সূরা {continueSurah.bengaliName}
                <span className="ml-2 text-sm font-normal text-night-300">
                  {continueSurah.englishName}
                </span>
              </p>
              <div className="mt-2 h-1.5 w-56 overflow-hidden rounded-full bg-night-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-300"
                  style={{ width: `${Math.max(4, continueProgress)}%` }}
                />
              </div>
            </div>
            <Link
              href={`/surah/${continueSurah.number}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-5 py-3 text-sm font-bold text-night-950 transition hover:bg-gold-300"
            >
              চালিয়ে পড়ুন <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
            সুবিধাসমূহ
          </p>
          <h2 className="mt-3 text-3xl font-bold text-night-900 sm:text-4xl">
            하나의 অ্যাপ, সম্পূর্ণ অধ্যয়ন
          </h2>
          <p className="mt-4 text-night-600">
            পড়া, শোনা, বুঝা, নোট রাখা এবং অগ্রগতি ট্র্যাক করা — সবকিছু আপনার
            পছন্দের জায়গায়।
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="card card-hover animate-fade-up p-6"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-night-700 to-night-900 text-gold-300 shadow-md shadow-night-900/20">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-night-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-night-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED SURAHS */}
      <section className="bg-sand/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
                জনপ্রিয় সূরা
              </p>
              <h2 className="mt-3 text-3xl font-bold text-night-900">
                পড়া শুরু করুন
              </h2>
            </div>
            <Link
              href="/surahs"
              className="hidden items-center gap-1.5 text-sm font-semibold text-night-700 hover:text-gold-700 sm:inline-flex"
            >
              সব সূরা <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((n) => {
              const s = getSurahMeta(n);
              return s ? <SurahCard key={n} surah={s} /> : null;
            })}
          </div>
        </div>
      </section>

      {/* LAST TEN */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
              সীরাত
            </p>
            <h2 className="mt-3 text-3xl font-bold text-night-900">
              কুরআনের শেষ ১০টি সূরা
            </h2>
            <p className="mt-3 max-w-xl text-night-600">
              রোজার তরাবিহ ও নামাজে সবচেয়ে বেশি পড়া হয় এই সূরাগুলো।
            </p>
          </div>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {lastTen.map((s) => (
            <SurahCard key={s.number} surah={s} compact />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-night-900 via-night-800 to-night-900 p-10 text-center text-white sm:p-14">
          <div className="pattern-islamic-light absolute inset-0 opacity-[0.07]" />
          <div className="relative">
            <p className="quran-text text-4xl text-gold-300" dir="rtl">
              وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
            </p>
            <h2 className="mt-4 text-3xl font-bold">
              আজই পড়া শুরু করুন
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-night-200">
              বুকমার্ক, নোট ও অগ্রগতি রাখতে চাইলে ফ্রি অ্যাকাউন্ট খুলুন —
              আপনার সবকিছু নিরাপদে সংরক্ষিত থাকবে।
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {user ? (
                <Link
                  href="/dashboard"
                  className="rounded-xl bg-gold-400 px-6 py-3 text-sm font-bold text-night-950 transition hover:bg-gold-300"
                >
                  আমার ড্যাশবোর্ড
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/signup"
                    className="rounded-xl bg-gold-400 px-6 py-3 text-sm font-bold text-night-950 transition hover:bg-gold-300"
                  >
                    ফ্রি অ্যাকাউন্ট খুলুন
                  </Link>
                  <Link
                    href="/auth/signin"
                    className="rounded-xl border border-night-600 px-6 py-3 text-sm font-semibold text-night-100 transition hover:border-gold-500/60"
                  >
                    সাইন ইন
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
