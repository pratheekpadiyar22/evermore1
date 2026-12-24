import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, Lora } from "next/font/google";
import "./globals.css";
import { EvermoreProvider } from "@/lib/store";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Evermore — A home for everything you've ever been",
  description:
    "A private digital home for your journals, photographs, poetry, letters and memories. Preserve your whole life, one little memory at a time.",
  applicationName: "Evermore",
  authors: [{ name: "Evermore" }],
  openGraph: {
    title: "Evermore — A home for everything you've ever been",
    description: "Some moments deserve more than a memory.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F0E9DC" },
    { media: "(prefers-color-scheme: dark)", color: "#211B17" },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem('evermore.theme');if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t;}else if(window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.dataset.theme='dark';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${lora.variable} ${dmSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <EvermoreProvider>{children}</EvermoreProvider>
      </body>
    </html>
  );
}
