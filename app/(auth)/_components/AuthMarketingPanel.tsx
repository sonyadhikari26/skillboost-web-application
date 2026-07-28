import Logo from "@/app/_components/Logo";

function CourseCardIllustration() {
  return (
    <div className="relative mt-12 select-none">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-indigo-500/20 via-transparent to-cyan-400/10 blur-2xl" />

      <div className="relative -rotate-3 rounded-2xl border border-white/10 bg-white/[0.06] p-5 pt-8 shadow-2xl backdrop-blur-sm">
        <p className="max-w-[70%] text-xs font-semibold uppercase tracking-wider text-slate-400">
          Full Stack Web Development
        </p>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400" />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            68% complete
          </span>
          <span>12 / 18 lessons</span>
        </div>

        <div className="mt-5 flex -space-x-2">
          {["JD", "AK", "MR", "SL"].map((initials, i) => (
            <div
              key={initials}
              className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-slate-900 text-[10px] font-semibold text-white"
              style={{
                backgroundColor: ["#6366f1", "#8b5cf6", "#3b82f6", "#06b6d4"][i],
              }}
            >
              {initials}
            </div>
          ))}
        </div>
      </div>

      <div className="absolute -right-6 -top-8 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-slate-900 shadow-xl rotate-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <div>
          <p className="text-[11px] font-bold leading-tight">Lesson complete</p>
          <p className="text-[10px] leading-tight text-slate-500">+50 XP earned</p>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-6 rounded-xl bg-white px-3 py-2 text-slate-900 shadow-xl -rotate-3">
        <div className="flex items-center gap-0.5 text-amber-400">
          {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
            </svg>
          ))}
        </div>
        <p className="mt-1 text-[10px] font-semibold text-slate-500">4.9 average rating</p>
      </div>
    </div>
  );
}

export default function AuthMarketingPanel() {
  return (
    <aside className="relative hidden flex-col overflow-hidden bg-slate-900 p-10 text-white lg:flex lg:w-[42%] xl:p-14">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="relative flex h-full flex-col justify-between">
        <Logo variant="light" />

        <div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Master your craft with precision
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-slate-300">
            Join a community of 50,000+ professionals who use SkillBoost to
            accelerate their learning and share expertise with the world.
          </p>

          <CourseCardIllustration />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {["JD", "AK", "MR", "SL"].map((initials, i) => (
              <div
                key={initials}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 text-xs font-semibold text-white"
                style={{
                  backgroundColor: ["#6366f1", "#8b5cf6", "#3b82f6", "#06b6d4"][i],
                }}
              >
                {initials}
              </div>
            ))}
          </div>
          <p className="text-sm text-slate-400">Trusted by world-class teams</p>
        </div>
      </div>
    </aside>
  );
}
