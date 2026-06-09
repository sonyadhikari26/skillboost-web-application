import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center">
      <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-indigo-600">
        Modern E-Learning Platform
      </p>
      <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
        Connect students and tutors in one interactive learning space
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-slate-600">
        SkillBoost helps learners find expert tutors and gives educators the tools
        to share knowledge effectively.
      </p>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link
          href="/register"
          className="rounded-xl bg-indigo-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Create Account
        </Link>
        <Link
          href="/login"
          className="rounded-xl border border-slate-300 bg-white px-8 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Sign In
        </Link>
      </div>
    </main>
  );
}
