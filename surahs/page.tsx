import type { Metadata } from "next";
import { getSurahIndex, bnNum } from "@/lib/quran";
import { SurahExplorer } from "@/components/surah-explorer";

export const metadata: Metadata = {
  title: "সূরাসমূহ",
  description: "কুরআনের ১১৪টি সূরার তালিকা — আরবি, বাংলা ও ইংরেজি নাম, আয়াত সংখ্যা ও মাক্কী/মাদানী বিভাজন।",
};

export default function SurahsPage() {
  const surahs = getSurahIndex();
  const makki = surahs.filter((s) => s.revelationType === "meccan").length;
  const madani = surahs.length - makki;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
            কুরআনুল কারীম
          </p>
          <h1 className="mt-2 text-4xl font-bold text-night-900">সূরাসমূহ</h1>
          <p className="mt-3 max-w-xl text-night-600">
            মোট {bnNum(surahs.length)}টি সূরা — {bnNum(makki)}টি মাক্কী ও{" "}
            {bnNum(madani)}টি মাদানী। খুঁজুন, বাছাই করুন এবং পড়া শুরু করুন।
          </p>
        </div>
      </div>
      <SurahExplorer surahs={surahs} />
    </div>
  );
}
