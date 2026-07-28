jest.mock("@/lib/api/axios-instance", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));
jest.mock("@/lib/cookies", () => ({
  __esModule: true,
  getTokenCookie: jest.fn(),
}));

import axiosInstance from "@/lib/api/axios-instance";
import { getTokenCookie } from "@/lib/cookies";
import {
  listAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
} from "@/lib/actions/admin-user-action";

const mockedGet = axiosInstance.get as jest.Mock;
const mockedPost = axiosInstance.post as jest.Mock;
const mockedPatch = axiosInstance.patch as jest.Mock;
const mockedDelete = axiosInstance.delete as jest.Mock;
const mockedGetToken = getTokenCookie as jest.Mock;

describe("admin-user-action", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("listAdminUsers returns users and meta on success", async () => {
    mockedGet.mockResolvedValueOnce({
      data: { data: [{ _id: "1", name: "A" }], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } },
    });
    const result = await listAdminUsers({ page: 1 });
    expect(result.users).toHaveLength(1);
    expect(result.meta.total).toBe(1);
  });

  it("listAdminUsers throws (does not swallow) on failure", async () => {
    mockedGet.mockRejectedValueOnce({ response: { data: { message: "Forbidden" } } });
    await expect(listAdminUsers({})).rejects.toThrow("Forbidden");
  });

  it("listAdminUsers throws 'Login required' when there is no token", async () => {
    mockedGetToken.mockResolvedValueOnce(undefined);
    await expect(listAdminUsers({})).rejects.toThrow("Login required");
  });

  it("createAdminUser returns success:false on failure instead of throwing", async () => {
    mockedPost.mockRejectedValueOnce({ response: { data: { message: "Email already registered" } } });
    const result = await createAdminUser({ name: "A", email: "a@b.com", role: "student" });
    expect(result.success).toBe(false);
    expect(result.message).toBe("Email already registered");
  });

  it("updateAdminUser strips password fields when no password is provided", async () => {
    mockedPatch.mockResolvedValueOnce({ data: { success: true, data: {} } });
    await updateAdminUser("1", { name: "A", email: "a@b.com", role: "student" });
    const [, payload] = mockedPatch.mock.calls[0];
    expect(payload.password).toBeUndefined();
    expect(payload.confirmPassword).toBeUndefined();
  });

  it("updateAdminUser keeps password fields when a password is provided", async () => {
    mockedPatch.mockResolvedValueOnce({ data: { success: true, data: {} } });
    await updateAdminUser("1", {
      name: "A",
      email: "a@b.com",
      role: "student",
      password: "NewPass123!",
      confirmPassword: "NewPass123!",
    });
    const [, payload] = mockedPatch.mock.calls[0];
    expect(payload.password).toBe("NewPass123!");
  });

  it("deleteAdminUser returns success:true on a successful delete", async () => {
    mockedDelete.mockResolvedValueOnce({ data: { success: true, message: "Deleted" } });
    const result = await deleteAdminUser("1");
    expect(result.success).toBe(true);
    expect(result.message).toBe("Deleted");
  });
});
