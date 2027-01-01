import Link from "next/link";
import { BookIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-2xl place-items-center px-4 py-32 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-night-100 text-night-600">
        <BookIcon className="h-10 w-10" />
      </span>
      <p className="quran-text mt-6 text-6xl text-gold-600" dir="rtl">
        ٤٠٤
      </p>
      <h1 className="mt-4 text-3xl font-bold text-night-900">পাতাটি পাওয়া যায়নি</h1>
      <p className="mt-3 max-w-md text-night-600">
        যে পাতাটি খুঁজছেন তা আছে না বা সরানো হয়ে গেছে। হোমে ফিরে কুরআন পড়া
        শুরু করুন।
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="rounded-xl bg-night-800 px-5 py-3 text-sm font-bold text-gold-200 hover:bg-night-700"
        >
          হোম
        </Link>
        <Link
          href="/surahs"
          className="rounded-xl border border-night-200 px-5 py-3 text-sm font-bold text-night-700 hover:bg-night-50"
        >
          সূরাসমূহ
        </Link>
      </div>
    </div>
  );
}
