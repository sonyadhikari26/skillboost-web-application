jest.mock("@/lib/api/axios-instance", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() },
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
import {
  fetchMyLearning,
  fetchNotifications,
  enrollInCourse,
  cancelEnrollment,
  addBookmark,
} from "@/lib/actions/student-action";

const mockedGet = axiosInstance.get as jest.Mock;
const mockedPost = axiosInstance.post as jest.Mock;
const mockedDelete = axiosInstance.delete as jest.Mock;
const mockedGetToken = getTokenCookie as jest.Mock;

describe("student-action: read helpers redirect/fallback consistently", () => {
  it("fetchMyLearning redirects to /login with no token", async () => {
    mockedGetToken.mockResolvedValueOnce(undefined);
    await expect(fetchMyLearning()).rejects.toThrow("NEXT_REDIRECT:/login");
  });

  it("fetchMyLearning returns an empty fallback shape when the request fails", async () => {
    mockedGetToken.mockResolvedValueOnce("test-token");
    mockedGet.mockRejectedValueOnce(new Error("boom"));
    const result = await fetchMyLearning();
    expect(result).toEqual({ courses: [], history: [] });
  });

  it("fetchNotifications returns an empty array on failure", async () => {
    mockedGetToken.mockResolvedValueOnce("test-token");
    mockedGet.mockRejectedValueOnce(new Error("boom"));
    const result = await fetchNotifications();
    expect(result).toEqual([]);
  });
});

describe("student-action: mutation helpers", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("enrollInCourse posts to the enroll endpoint and reports success", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, message: "Enrolled" } });
    const result = await enrollInCourse("course-1");
    expect(result).toEqual({ success: true, message: "Enrolled" });
    expect(mockedPost.mock.calls[0][0]).toContain("course-1/enroll");
  });

  it("enrollInCourse surfaces the backend error message on failure", async () => {
    mockedPost.mockRejectedValueOnce({ response: { data: { message: "Already enrolled in this course" } } });
    const result = await enrollInCourse("course-1");
    expect(result.success).toBe(false);
    expect(result.message).toBe("Already enrolled in this course");
  });

  it("cancelEnrollment deletes the enrollment endpoint", async () => {
    mockedDelete.mockResolvedValueOnce({ data: { success: true, message: "Cancelled" } });
    const result = await cancelEnrollment("course-1");
    expect(result.success).toBe(true);
    expect(mockedDelete.mock.calls[0][0]).toContain("course-1/enrollment");
  });

  it("addBookmark sends targetId and targetType in the body", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, message: "Bookmarked" } });
    await addBookmark("course-1", "course");
    const [, body] = mockedPost.mock.calls[0];
    expect(body).toEqual({ targetId: "course-1", targetType: "course" });
  });
});
