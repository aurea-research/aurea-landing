import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const editorial = localFont({
  src: "../../public/fonts/editorial.woff2",
  variable: "--font-editorial",
  display: "swap",
});

const functional = localFont({
  src: "../../public/fonts/functional.woff2",
  variable: "--font-functional",
  display: "swap",
});

const mono = localFont({
  src: "../../public/fonts/IBMPlexMono-Regular.ttf",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aurea: Digital Classicism. The art of intelligence.",
  description:
    "Aurea is an independent AI research lab building specialized models for code, with reproducible methods and explicit limits.",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0c0c",
  colorScheme: "only light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${editorial.variable} ${functional.variable} ${mono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
