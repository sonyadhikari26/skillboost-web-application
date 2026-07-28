jest.mock("@/lib/api/axios-instance", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

import axiosInstance from "@/lib/api/axios-instance";
import { login, register, forgotPassword, resetPassword } from "@/lib/api/auth";

const mockedPost = axiosInstance.post as jest.Mock;

describe("lib/api/auth", () => {
  it("login posts to the login endpoint and returns response data", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, data: { token: "abc" } } });
    const result = await login({ email: "a@b.com", password: "pw" });
    expect(mockedPost).toHaveBeenCalledWith("/api/v1/auth/login", { email: "a@b.com", password: "pw" });
    expect(result).toEqual({ success: true, data: { token: "abc" } });
  });

  it("login throws a normalized error on failure", async () => {
    mockedPost.mockRejectedValueOnce({ response: { data: { message: "Invalid credentials" } } });
    await expect(login({ email: "a@b.com", password: "wrong" })).rejects.toThrow("Invalid credentials");
  });

  it("register posts to the register endpoint", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, data: { _id: "1" } } });
    await register({ name: "A", email: "a@b.com", password: "pw123456", confirmPassword: "pw123456", role: "student" });
    expect(mockedPost).toHaveBeenCalledWith("/api/v1/auth/register", expect.objectContaining({ email: "a@b.com" }));
  });

  it("forgotPassword posts to the forgot-password endpoint", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, message: "sent" } });
    const result = await forgotPassword({ email: "a@b.com" });
    expect(mockedPost).toHaveBeenCalledWith("/api/v1/auth/forgot-password", { email: "a@b.com" });
    expect(result.message).toBe("sent");
  });

  it("resetPassword posts to the reset-password endpoint", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true } });
    await resetPassword({ token: "tok", password: "pw123456", confirmPassword: "pw123456" });
    expect(mockedPost).toHaveBeenCalledWith("/api/v1/auth/reset-password", {
      token: "tok",
      password: "pw123456",
      confirmPassword: "pw123456",
    });
  });

  it("forgotPassword throws a normalized default message when none is provided", async () => {
    mockedPost.mockRejectedValueOnce(new Error());
    await expect(forgotPassword({ email: "a@b.com" })).rejects.toThrow("Could not send reset email");
  });
});
