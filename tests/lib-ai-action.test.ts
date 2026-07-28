jest.mock("@/lib/api/axios-instance", () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));
jest.mock("@/lib/cookies", () => ({
  __esModule: true,
  getTokenCookie: jest.fn(),
}));
jest.mock("next/navigation", () => ({
  __esModule: true,
  redirect: jest.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

import axiosInstance from "@/lib/api/axios-instance";
import { getTokenCookie } from "@/lib/cookies";
import { redirect } from "next/navigation";
import { sendAiStudyMessage, type AiChatMessage } from "@/lib/actions/ai-action";

const mockedPost = axiosInstance.post as jest.Mock;
const mockedGetToken = getTokenCookie as jest.Mock;
const mockedRedirect = redirect as unknown as jest.Mock;

describe("ai-action: sendAiStudyMessage", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("redirects to /login when there is no token", async () => {
    mockedGetToken.mockResolvedValueOnce(undefined);
    await expect(sendAiStudyMessage([])).rejects.toThrow("NEXT_REDIRECT:/login");
    expect(mockedRedirect).toHaveBeenCalledWith("/login");
  });

  it("returns success:true with the reply on a successful call", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, data: { reply: "Here is an answer." } } });
    const result = await sendAiStudyMessage([{ role: "user", content: "Hi" }]);
    expect(result).toEqual({ success: true, reply: "Here is an answer." });
  });

  it("returns a fallback failure message when the request throws with no response body", async () => {
    mockedPost.mockRejectedValueOnce(new Error("network down"));
    const result = await sendAiStudyMessage([{ role: "user", content: "Hi" }]);
    expect(result.success).toBe(false);
    expect(result.message).toContain("GEMINI_API_KEY");
  });

  it("drops empty-content messages, keeps only the last 12, and truncates each to 4000 chars", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, data: { reply: "ok" } } });

    const longContent = "x".repeat(5000);
    const messages: AiChatMessage[] = [
      { role: "user", content: "   " }, // dropped: whitespace only
      ...Array.from({ length: 15 }, (_, i) => ({ role: "user" as const, content: `msg-${i}` })),
      { role: "assistant", content: longContent },
    ];

    await sendAiStudyMessage(messages);

    const [, body] = mockedPost.mock.calls[0];
    const sentMessages = body.messages as AiChatMessage[];
    expect(sentMessages).toHaveLength(12);
    expect(sentMessages.some((m) => m.content.trim() === "")).toBe(false);
    expect(sentMessages[sentMessages.length - 1].content).toHaveLength(4000);
  });
});
