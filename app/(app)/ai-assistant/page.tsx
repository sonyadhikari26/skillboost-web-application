import Link from "next/link";
import { fetchProfile } from "@/lib/actions/user-action";
import AiAssistantClient from "@/app/(app)/ai-assistant/AiAssistantClient";

export default async function AiAssistantPage() {
  const user = await fetchProfile();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-[#031d36] p-7 text-white shadow-2xl shadow-slate-900/20">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-100">AI Feature</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight">SkillBoost AI Assistant</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            {user.role === "tutor" || user.role === "admin"
              ? "Generate course ideas, quizzes, rubrics, and feedback support for your tutor workflow."
              : "Get explanations, summaries, practice questions, and study plans for your learning workflow."}
          </p>
        </div>
        <Link href="/dashboard" className="rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950 hover:bg-cyan-50">
          Back to Dashboard
        </Link>
      </div>

      <AiAssistantClient user={user} />
    </div>
  );
}
