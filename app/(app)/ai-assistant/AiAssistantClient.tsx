"use client";

import { useMemo, useState, useTransition } from "react";
import { sendAiStudyMessage, type AiChatMessage } from "@/lib/actions/ai-action";
import type { UserProfile } from "@/lib/actions/user-action";

const STUDENT_PROMPT =
  "You are SkillBoost AI Study Assistant. Help students understand lessons, assignments, resources, and course concepts. Be clear, practical, encouraging, and do not complete graded work dishonestly. Prefer explanations, steps, examples, and practice questions.";

const TUTOR_PROMPT =
  "You are SkillBoost AI Tutor Assistant. Help tutors draft lesson outlines, quiz questions, assignment ideas, rubrics, feedback, and resource summaries. Keep suggestions practical for an LMS course.";

const STUDENT_QUICK_PROMPTS = [
  "Explain this topic in simple language",
  "Make 5 practice questions",
  "Summarize my assignment instructions",
  "Create a study plan for this week",
];

const TUTOR_QUICK_PROMPTS = [
  "Create a lesson outline",
  "Generate quiz questions",
  "Draft an assignment rubric",
  "Suggest resources for this topic",
];

function rolePrompt(role: UserProfile["role"]) {
  return role === "tutor" || role === "admin" ? TUTOR_PROMPT : STUDENT_PROMPT;
}

export default function AiAssistantClient({ user }: { user: UserProfile }) {
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      role: "assistant",
      content:
        user.role === "tutor" || user.role === "admin"
          ? "Tell me what you are teaching, and I can help draft lessons, quizzes, assignments, or feedback."
          : "Ask me about a lesson, assignment, course resource, or topic you are studying.",
    },
  ]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const quickPrompts = useMemo(
    () => (user.role === "tutor" || user.role === "admin" ? TUTOR_QUICK_PROMPTS : STUDENT_QUICK_PROMPTS),
    [user.role]
  );

  const sendMessage = (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || isPending) return;

    setError("");
    setInput("");
    const nextMessages: AiChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);

    startTransition(async () => {
      const result = await sendAiStudyMessage([
        { role: "system", content: rolePrompt(user.role) },
        ...nextMessages.filter((message) => message.role !== "system"),
      ]);

      if (result.success) {
        setMessages((current) => [...current, { role: "assistant", content: result.reply || "I could not generate a response." }]);
        return;
      }

      setError(result.message || "AI assistant could not answer.");
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-6">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">
            {user.role === "tutor" || user.role === "admin" ? "Tutor AI" : "Study AI"}
          </p>
          <h2 className="mt-3 text-xl font-black text-slate-950">Quick actions</h2>
          <div className="mt-5 grid gap-3">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-black text-slate-700 transition hover:border-cyan-300 hover:bg-white"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Best use</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Paste lesson notes, resource text, assignment instructions, or a topic. The assistant uses your role to shape the answer.
          </p>
        </div>
      </aside>

      <section className="rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
        <div className="border-b border-slate-200 p-5">
          <p className="text-sm font-black text-slate-950">SkillBoost AI Assistant</p>
          <p className="mt-1 text-sm text-slate-500">Powered by your backend AI endpoint</p>
        </div>

        <div className="max-h-[620px] min-h-[420px] space-y-4 overflow-y-auto p-5">
          {messages.map((message, index) => {
            const isUser = message.role === "user";
            return (
              <div key={`${message.role}-${index}`} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={[
                    "max-w-[760px] whitespace-pre-wrap rounded-3xl px-5 py-4 text-sm leading-7",
                    isUser ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-700",
                  ].join(" ")}
                >
                  {message.content}
                </div>
              </div>
            );
          })}
          {isPending ? (
            <div className="inline-flex rounded-3xl bg-cyan-50 px-5 py-4 text-sm font-black text-cyan-800">
              Thinking...
            </div>
          ) : null}
        </div>

        {error ? (
          <div className="mx-5 mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        ) : null}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-3 border-t border-slate-200 p-5"
        >
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask for an explanation, summary, quiz, rubric, or study plan..."
            className="min-h-12 flex-1 resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300 focus:bg-white"
          />
          <button
            type="submit"
            disabled={isPending || !input.trim()}
            className="h-12 rounded-2xl bg-cyan-500 px-6 text-sm font-black text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
