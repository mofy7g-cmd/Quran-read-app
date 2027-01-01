import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Amiri, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AudioProvider } from "@/components/audio-provider";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "নূরুল কুরআন — কুরআন পড়ুন, বুঝুন, হেফাজত রাখুন",
    template: "%s | নূরুল কুরআন",
  },
  description:
    "বাংলা ভাষীর মুসলিমদের জন্য কুরআন পড়া ও অধ্যয়নের অ্যাপ — আরবি লিপি, বাংলা অনুবাদ, মুখতাব বাক্য, বুকমার্ক ও নোট।",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn" className={`${amiri.variable} ${hindSiliguri.variable}`}>
      <body className="min-h-screen bg-cream font-sans text-night-950 antialiased">
        <AudioProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </AudioProvider>
      </body>
    </html>
  );
}
