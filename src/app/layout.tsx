import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/components/StoreProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jira Clone",
  description: "Real-time task management",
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
      {/* We added dark mode colors to the body here: bg-slate-900 text-slate-100 */}
      <body className="min-h-full flex flex-col bg-slate-900 text-slate-100">

        {/* We wrap the entire app in our Redux Provider right here! */}
        <StoreProvider>
          {children}
        </StoreProvider>

      </body>
    </html>
  );
}
