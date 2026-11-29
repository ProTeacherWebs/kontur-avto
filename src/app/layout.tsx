import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Unbounded } from "next/font/google";
import { MotionProvider } from "@/components/site/MotionProvider";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-unbounded",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Контур Авто: инженерный автосервис в Москве",
  description:
    "Регламентное ТО, инструментальная диагностика, ремонт двигателя, КПП и ходовой с видеоотчётом и фиксированной сметой.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${unbounded.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} dark`}
    >
      <body className="min-h-[100dvh] bg-[#10141b] text-[#edf1f7] antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
