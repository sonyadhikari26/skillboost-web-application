import type { Metadata } from "next";
import "./globals.css";
import { getUserData } from "@/lib/cookies";
import { UserProvider } from "@/app/providers/UserProvider";

export const metadata: Metadata = {
  title: "SkillBoost - Modern E-Learning Platform",
  description:
    "Connect students and tutors in an interactive learning environment.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUserData();

  return (
    <html lang="en" className="light">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        <UserProvider initialUser={user}>{children}</UserProvider>
      </body>
    </html>
  );
}
