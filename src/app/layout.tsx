import type { Metadata } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import { MotionProvider } from "@/components/site/MotionProvider";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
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
      className={`${manrope.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-[100dvh] bg-[#121316] text-[#edeef0] antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
