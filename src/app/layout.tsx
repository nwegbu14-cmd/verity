import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Verity — Remote Job Accessibility Analysis",
  description:
    "Verity helps newcomers to Canada identify remote jobs that are actually realistic for them, by surfacing hidden hiring friction before you apply.",
  keywords: [
    "remote jobs Canada",
    "newcomers Canada",
    "job accessibility",
    "immigration Canada",
    "women in tech",
  ],
  openGraph: {
    title: "Verity — Remote Job Accessibility Analysis",
    description:
      "Remote does not always mean accessible. Verity helps newcomers identify hidden barriers in remote job postings.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
