import type { Metadata, Viewport } from "next";
import { operator } from "@/lib/public-pages";
import { site, absoluteUrl } from "@/lib/site";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
const jetBrainsNerd = localFont({
  src: [
    {
      path: "./fonts/JetBrainsMonoNLNerdFont-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/JetBrainsMonoNLNerdFont-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/JetBrainsMonoNLNerdFont-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/JetBrainsMonoNLNerdFont-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-jetbrains-nerd",
  display: "swap",
  preload: false,
  fallback: ["JetBrains Nerd Symbols", "ui-monospace", "monospace"],
  adjustFontFallback: false,
});
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "LotmhPulse — Status dos serviços",
    template: "%s | LotmhPulse",
  },
  description: site.description,
  applicationName: site.name,
  category: "technology",
  creator: operator.name,
  publisher: operator.name,
  authors: [{ name: operator.name, url: operator.url }],
  robots: { index: true, follow: true },
  manifest: "/manifest.webmanifest",
  referrer: "strict-origin-when-cross-origin",
  alternates: {
    canonical: absoluteUrl("/"),
    types: {
      "application/rss+xml": [
        { url: absoluteUrl("/feed.xml"), title: "Incidentes — LotmhPulse" },
      ],
    },
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfdfb" },
    { media: "(prefers-color-scheme: dark)", color: "#141813" },
  ],
  colorScheme: "light dark",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={jetBrainsNerd.variable}
      data-theme="light"
      suppressHydrationWarning
    >
      <head>
        <link rel="describedby" href="/llms.txt" type="text/plain" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var t='system';try{var s=localStorage.getItem('lotmhpulse-theme');if(s==='light'||s==='dark')t=s;}catch(e){}var r=document.documentElement;r.dataset.themePreference=t;r.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;})();`,
          }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Ir para o conteúdo
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
