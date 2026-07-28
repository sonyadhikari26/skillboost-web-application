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
import { redirect } from "next/navigation";
import {
  fetchDashboardSummary,
  fetchCourseCatalog,
  fetchStudentDashboardCourses,
  type StudentDashboardSummary,
} from "@/lib/actions/dashboard-action";

const mockedGet = axiosInstance.get as jest.Mock;
const mockedGetToken = getTokenCookie as jest.Mock;
const mockedRedirect = redirect as unknown as jest.Mock;

describe("dashboard-action", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("fetchDashboardSummary dedupes courses by id", async () => {
    mockedGet.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          role: "student",
          profile: {},
          summary: {
            courses: [
              { id: "1", title: "A" },
              { id: "1", title: "A duplicate" },
              { id: "2", title: "B" },
            ],
          },
        },
      },
    });
    const result = await fetchDashboardSummary();
    expect(result.summary.courses).toHaveLength(2);
  });

  it("fetchDashboardSummary falls back to a default student summary on a caught error", async () => {
    mockedGet.mockRejectedValueOnce(new Error("network down"));
    const result = await fetchDashboardSummary();
    const summary = result.summary as StudentDashboardSummary;
    expect(result.role).toBe("student");
    expect(summary.courses).toEqual([]);
    expect(summary.stats.activeCourses).toBe(0);
  });

  it("fetchDashboardSummary redirects to /login when there is no token", async () => {
    mockedGetToken.mockResolvedValueOnce(undefined);
    await expect(fetchDashboardSummary()).rejects.toThrow("NEXT_REDIRECT:/login");
    expect(mockedRedirect).toHaveBeenCalledWith("/login");
  });

  it("fetchCourseCatalog maps _id to id and dedupes", async () => {
    mockedGet.mockResolvedValueOnce({
      data: {
        success: true,
        data: [
          { _id: "1", title: "A", description: "", isPublished: true },
          { _id: "1", title: "A", description: "", isPublished: true },
        ],
      },
    });
    const result = await fetchCourseCatalog();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("1");
  });

  it("fetchStudentDashboardCourses returns an empty array when the API call fails", async () => {
    mockedGet.mockRejectedValueOnce(new Error("boom"));
    const result = await fetchStudentDashboardCourses();
    expect(result).toEqual([]);
  });
});
