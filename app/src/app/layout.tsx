import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AdmitIQ - মেডিকেল ভর্তি পরীক্ষার স্মার্ট প্রস্তুতি",
  description: "Exams that understand how you think. HSC Biology smart exam preparation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${notoSansBengali.variable}`}
    >
      <body className="bg-ground text-ink min-h-screen flex flex-col font-body selection:bg-accent selection:text-white">
        <Header />
        <main className="flex-1 w-full max-w-md mx-auto px-4 py-4 sm:max-w-xl md:max-w-3xl">
          {children}
        </main>
      </body>
    </html>
  );
}
