import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkillBoost - Modern E-Learning Platform",
  description:
    "Connect students and tutors in an interactive learning environment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
