import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Condensed, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { SITE } from "@/config/site";
import "./globals.css";

const sofia = Sofia_Sans({ variable: "--font-sofia", subsets: ["latin"] });
const sofiaCondensed = Sofia_Sans_Condensed({ variable: "--font-sofia-condensed", subsets: ["latin"] });
const sofiaExtraCondensed = Sofia_Sans_Extra_Condensed({ variable: "--font-sofia-xc", subsets: ["latin"] });

const description = "Daily film and TV puzzles: CloseUps, Casting call and Ratings Cliff.";

export const metadata: Metadata = {
  // Share previews need absolute image addresses; preview deployments get their own from Vercel.
  metadataBase: new URL(
    process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : SITE.url,
  ),
  title: SITE.name,
  description,
  openGraph: { title: SITE.name, description, siteName: SITE.name, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e8eef1" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1014" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sofia.variable} ${sofiaCondensed.variable} ${sofiaExtraCondensed.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
