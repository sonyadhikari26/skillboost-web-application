jest.mock("@/lib/api/axios-instance", () => ({
  __esModule: true,
  default: { get: jest.fn(), put: jest.fn(), post: jest.fn() },
}));
jest.mock("@/lib/cookies", () => ({
  __esModule: true,
  getTokenCookie: jest.fn(),
  storeUserData: jest.fn(),
}));
jest.mock("next/navigation", () => ({
  __esModule: true,
  redirect: jest.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

import axiosInstance from "@/lib/api/axios-instance";
import { getTokenCookie, storeUserData } from "@/lib/cookies";
import { redirect } from "next/navigation";
import {
  fetchProfile,
  updateProfileAction,
  updatePasswordAction,
  fetchTutorResources,
} from "@/lib/actions/user-action";

const mockedGet = axiosInstance.get as jest.Mock;
const mockedPut = axiosInstance.put as jest.Mock;
const mockedPost = axiosInstance.post as jest.Mock;
const mockedGetToken = getTokenCookie as jest.Mock;
const mockedStoreUserData = storeUserData as jest.Mock;
const mockedRedirect = redirect as unknown as jest.Mock;

describe("user-action: fetchProfile", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("redirects to /login when there is no token", async () => {
    mockedGetToken.mockResolvedValueOnce(undefined);
    await expect(fetchProfile()).rejects.toThrow("NEXT_REDIRECT:/login");
  });

  it("returns the profile data on success", async () => {
    mockedGet.mockResolvedValueOnce({ data: { success: true, data: { _id: "1", name: "A" } } });
    const result = await fetchProfile();
    expect(result).toEqual({ _id: "1", name: "A" });
  });

  it("redirects to /login when the response is not successful", async () => {
    mockedGet.mockResolvedValueOnce({ data: { success: false } });
    await expect(fetchProfile()).rejects.toThrow("NEXT_REDIRECT:/login");
  });

  it("redirects to /login when the request throws", async () => {
    mockedGet.mockRejectedValueOnce(new Error("network down"));
    await expect(fetchProfile()).rejects.toThrow("NEXT_REDIRECT:/login");
  });
});

describe("user-action: updateProfileAction", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("stores the returned user data and reports success", async () => {
    mockedPut.mockResolvedValueOnce({ data: { success: true, message: "Updated", data: { name: "New" } } });
    const result = await updateProfileAction(new FormData());
    expect(result.success).toBe(true);
    expect(mockedStoreUserData).toHaveBeenCalledWith({ name: "New" });
  });

  it("returns success:false on failure without throwing", async () => {
    mockedPut.mockRejectedValueOnce({ response: { data: { message: "Email taken" } } });
    const result = await updateProfileAction(new FormData());
    expect(result.success).toBe(false);
    expect(result.message).toBe("Email taken");
  });
});

describe("user-action: updatePasswordAction", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("renames password to newPassword in the request body", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, message: "Password changed" } });
    await updatePasswordAction({ currentPassword: "old", password: "new123456", confirmPassword: "new123456" });
    const [, body] = mockedPost.mock.calls[0];
    expect(body).toEqual({ currentPassword: "old", newPassword: "new123456", confirmPassword: "new123456" });
  });

  it("returns success:false when the current password is wrong", async () => {
    mockedPost.mockRejectedValueOnce({ response: { data: { message: "Current password is incorrect" } } });
    const result = await updatePasswordAction({ currentPassword: "wrong", password: "new123456", confirmPassword: "new123456" });
    expect(result.success).toBe(false);
    expect(result.message).toBe("Current password is incorrect");
  });
});

describe("user-action: fetchTutorResources", () => {
  it("returns null (not a redirect) when there is no token", async () => {
    mockedGetToken.mockResolvedValueOnce(undefined);
    const result = await fetchTutorResources();
    expect(result).toBeNull();
    expect(mockedRedirect).not.toHaveBeenCalled();
  });

  it("returns null on a failed request", async () => {
    mockedGetToken.mockResolvedValueOnce("test-token");
    mockedGet.mockRejectedValueOnce(new Error("boom"));
    const result = await fetchTutorResources();
    expect(result).toBeNull();
  });

  it("returns the resources payload on success", async () => {
    mockedGetToken.mockResolvedValueOnce("test-token");
    mockedGet.mockResolvedValueOnce({ data: { success: true, data: { message: "hi", resources: ["a"] } } });
    const result = await fetchTutorResources();
    expect(result).toEqual({ message: "hi", resources: ["a"] });
  });
});
