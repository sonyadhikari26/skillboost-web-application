import Logo from "@/app/_components/Logo";

export default function AuthMarketingPanel() {
  return (
    <aside className="relative hidden flex-col justify-between bg-slate-900 p-10 text-white lg:flex lg:w-[42%] xl:p-14">
      <Logo variant="light" />

      <div>
        <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
          Master your craft with precision
        </h1>
        <p className="mt-6 max-w-md text-base leading-relaxed text-slate-300">
          Join a community of 50,000+ professionals who use SkillBoost to
          accelerate their learning and share expertise with the world.
        </p>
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
    </aside>
  );
}
