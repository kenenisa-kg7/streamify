import type { Metadata } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Streamify – Movie discovery (student project)",
  description:
    "Streamify is a student portfolio project: browse movies and TV shows from TMDB and save them to your own lists. Not affiliated with Netflix.",
  // Add this after you create the property in Google Search Console:
  // verification: { google: "TOy3_mK0QlQR23LqnvlKGvRcn6uLOIVGtJ7fim73OE8" },
  
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${display.variable} ${body.variable}`}>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}