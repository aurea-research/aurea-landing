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

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://aurearesearch.org");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Aurea — Small LLMs & Code Autocomplete Models | Digital Classicism",
    template: "%s | Aurea Research",
  },
  description:
    "Aurea is an independent AI research lab building small LLMs and specialized code autocomplete models (FIM), with reproducible distillation methods, open weights, and explicit limits.",
  keywords: [
    "autocomplete models",
    "code autocomplete models",
    "small llms models",
    "small language models",
    "distilled code models",
    "fill-in-the-middle",
    "FIM autocomplete",
    "local code llm",
    "open weights code model",
    "modelos de autocomplete",
    "autocompletar código ia",
    "modelos de linguagem pequenos",
    "small llms",
    "modelos destilados",
    "pesos abertos",
    "Aurea Research",
  ],
  authors: [{ name: "Aurea Research", url: SITE_URL }],
  creator: "Aurea Research",
  publisher: "Aurea Research",
  category: "Technology",
  alternates: {
    canonical: "/",
    languages: {
      en: "/",
      "pt-BR": "/?lang=pt-br",
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Aurea Research",
    title: "Aurea — Small LLMs & Code Autocomplete Models",
    description:
      "Independent AI research lab building small LLMs and specialized code autocomplete models with reproducible distillation methods and open weights.",
    locale: "en_US",
    alternateLocale: ["pt_BR"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aurea — Small LLMs & Code Autocomplete Models",
    description:
      "Independent AI research lab building small LLMs and specialized code autocomplete models with reproducible methods and open weights.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0c0c0c",
  colorScheme: "only light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Aurea Research",
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.svg`,
        description:
          "Independent AI research lab building small LLMs and specialized code autocomplete models with reproducible distillation methods and open weights.",
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Aurea Research",
        inLanguage: ["en", "pt-BR"],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        name: "Aurea Small LLMs & Code Autocomplete Models",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Linux, macOS, Windows",
        description:
          "Specialized small language models (Small LLMs) and Fill-in-the-Middle (FIM) code autocomplete models distilled for low-latency local and edge inference.",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${editorial.variable} ${functional.variable} ${mono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
