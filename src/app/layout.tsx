import type { Metadata } from "next";
import localFont from "next/font/local";
import { MotionProvider } from "./components/Motion";
import "lenis/dist/lenis.css";
import "./globals.css";

const geist = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LoisDub — Developer",
  description:
    "Thoughtful code. Meaningful experiences. Explore LoisDub’s developer work, interface explorations, and technical toolkit.",
  openGraph: {
    title: "LoisDub — developer",
    description:
      "Thoughtful code. Meaningful experiences. A portfolio of development and interface explorations.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.variable}>
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
