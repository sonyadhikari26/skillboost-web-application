"use server";

import axiosInstance from "@/lib/api/axios-instance";
import { API } from "@/lib/api/endpoints";
import { getTokenCookie } from "@/lib/cookies";
import { redirect } from "next/navigation";

export type AiChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function sendAiStudyMessage(messages: AiChatMessage[]) {
  const token = await getTokenCookie();
  if (!token) {
    redirect("/login");
  }

  const safeMessages = messages
    .filter((message) => message.content.trim())
    .slice(-12)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, 4000),
    }));

  try {
    const response = await axiosInstance.post(
      API.AI.CHAT,
      { messages: safeMessages },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (response.data?.success) {
      return { success: true, reply: String(response.data.data?.reply || "") };
    }

    return { success: false, message: response.data?.message || "AI assistant could not answer." };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return {
      success: false,
      message: err.response?.data?.message || "AI assistant is unavailable. Check backend and GEMINI_API_KEY.",
    };
  }
}
