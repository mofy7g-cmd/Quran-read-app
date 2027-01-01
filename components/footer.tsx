import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-night-800 bg-night-950 text-night-200">
      <div className="pattern-islamic-light absolute inset-0 opacity-[0.04] pointer-events-none" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-gold-300 to-gold-600 text-night-950">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
                </svg>
              </span>
              <span className="text-lg font-bold text-gold-200">নূরুল কুরআন</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-night-300">
              বাংলা ভাষীর মুসলিম সমাজের জন্য কুরআন পড়া, বুঝা ও হেফাজত রাখার
              একটি সম্পূর্ণ অ্যাপ্লিকেশন — আরবি লিপি, বাংলা অনুবাদ, মুখতাব
              বাক্য, বুকমার্ক, নোট ও অগ্রগতি এক জায়গায়।
            </p>
            <p className="quran-text mt-5 text-xl text-gold-300/90" dir="rtl">
              إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ
            </p>
            <p className="mt-1 text-xs text-night-400">
              — সূরা আল-হিজর, ১৫:৯
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold-300">
              পড়া
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-gold-200" href="/surahs">সূরাসমূহ</Link></li>
              <li><Link className="hover:text-gold-200" href="/surah/1">সূরা ফাতিহা</Link></li>
              <li><Link className="hover:text-gold-200" href="/surah/36">সূরা ইয়াসীন</Link></li>
              <li><Link className="hover:text-gold-200" href="/surah/112">সূরা আল-ইখলাস</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold-300">
              আমার অ্যাকাউন্ট
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-gold-200" href="/bookmarks">বুকমার্ক</Link></li>
              <li><Link className="hover:text-gold-200" href="/notes">স্টাডি নোট</Link></li>
              <li><Link className="hover:text-gold-200" href="/dashboard">ড্যাশবোর্ড</Link></li>
              <li><Link className="hover:text-gold-200" href="/auth/signin">সাইন ইন</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-night-800 pt-6 text-xs text-night-400 sm:flex-row">
          <p>© {new Date().getFullYear()} নূরুল কুরআন — বাংলা কুরআন অধ্যয়ন অ্যাপ</p>
          <p>
            আরবি পাঠ: কুরআন সিমপ্ল · বাংলা অনুবাদ: মুহিউদ্দীন খান · বাক্য: মিশারি আল-আফাসি
          </p>
        </div>
      </div>
    </footer>
  );
}
