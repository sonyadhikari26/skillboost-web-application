// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css"; // Ensures your Tailwind styles load everywhere

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SkillBoost - Modern E-Learning Platform",
  description: "Connect students and tutors in an interactive learning environment.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900 antialiased`}>
        {/* The children prop injects your login and register pages here */}
        <main>{children}</main>
      </body>
    </html>
  );
}