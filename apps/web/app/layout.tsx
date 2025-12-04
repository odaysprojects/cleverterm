import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "CleverTerm - Contract Analysis Made Simple",
    template: "%s | CleverTerm",
  },
  description: "Get plain-English analysis of your contracts in ~90 seconds. See what you're really agreeing to before you sign.",
  keywords: ["contract analysis", "legal documents", "contract review", "employment contracts", "freelance contracts"],
  authors: [{ name: "CleverTerm" }],
  creator: "CleverTerm",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://cleverterm.com",
    title: "CleverTerm - Contract Analysis Made Simple",
    description: "Get plain-English analysis of your contracts in ~90 seconds. See what you're really agreeing to before you sign.",
    siteName: "CleverTerm",
  },
  twitter: {
    card: "summary_large_image",
    title: "CleverTerm - Contract Analysis Made Simple",
    description: "Get plain-English analysis of your contracts in ~90 seconds.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBFBFD" },
    { media: "(prefers-color-scheme: dark)", color: "#1D1D1F" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
