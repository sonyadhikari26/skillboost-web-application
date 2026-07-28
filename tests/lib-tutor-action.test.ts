jest.mock("@/lib/api/axios-instance", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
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
import { createTutorCourse, updateTutorCourse, deleteTutorCourse } from "@/lib/actions/tutor-action";

const mockedPost = axiosInstance.post as jest.Mock;
const mockedPut = axiosInstance.put as jest.Mock;
const mockedDelete = axiosInstance.delete as jest.Mock;
const mockedGetToken = getTokenCookie as jest.Mock;

function formDataWith(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

describe("tutor-action: createTutorCourse", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("rejects with no title", async () => {
    const result = await createTutorCourse(formDataWith({}));
    expect(result.success).toBe(false);
    expect(result.message).toBe("Course title is required");
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it("uses the plain imageUrl field when no file is attached", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true, message: "Course saved" } });
    await createTutorCourse(formDataWith({ title: "A Course", imageUrl: "https://example.com/a.png" }));
    const [, body] = mockedPost.mock.calls[0];
    expect(body.imageUrl).toBe("https://example.com/a.png");
  });

  it("builds a single module/lesson when lessonTitle is provided", async () => {
    mockedPost.mockResolvedValueOnce({ data: { success: true } });
    await createTutorCourse(formDataWith({ title: "A Course", lessonTitle: "Lesson 1" }));
    const [, body] = mockedPost.mock.calls[0];
    expect(body.modules).toHaveLength(1);
    expect(body.modules[0].lessons[0].title).toBe("Lesson 1");
  });

  it("returns success:false when the API call fails", async () => {
    mockedPost.mockRejectedValueOnce({ response: { data: { message: "Server error" } } });
    const result = await createTutorCourse(formDataWith({ title: "A Course" }));
    expect(result.success).toBe(false);
    expect(result.message).toBe("Server error");
  });
});

describe("tutor-action: updateTutorCourse", () => {
  beforeEach(() => {
    mockedGetToken.mockResolvedValue("test-token");
  });

  it("uploads a course image file and uses the returned url", async () => {
    mockedPost.mockResolvedValueOnce({ data: { data: { url: "/uploads/courses/image/new.png" } } });
    mockedPut.mockResolvedValueOnce({ data: { success: true } });

    const fd = formDataWith({ title: "A Course" });
    const file = new File(["fake-bytes"], "cover.png", { type: "image/png" });
    fd.set("courseImage", file);

    await updateTutorCourse("course-1", fd);

    expect(mockedPost).toHaveBeenCalled();
    const [, body] = mockedPut.mock.calls[0];
    expect(body.imageUrl).toBe("/uploads/courses/image/new.png");
  });

  it("falls back to the plain imageUrl field when the upload response has no url", async () => {
    mockedPost.mockResolvedValueOnce({ data: {} });
    mockedPut.mockResolvedValueOnce({ data: { success: true } });

    const fd = formDataWith({ title: "A Course", imageUrl: "https://example.com/fallback.png" });
    const file = new File(["fake-bytes"], "cover.png", { type: "image/png" });
    fd.set("courseImage", file);

    await updateTutorCourse("course-1", fd);
    const [, body] = mockedPut.mock.calls[0];
    expect(body.imageUrl).toBe("https://example.com/fallback.png");
  });
});

describe("tutor-action: deleteTutorCourse", () => {
  it("returns success:true on a successful delete", async () => {
    mockedGetToken.mockResolvedValue("test-token");
    mockedDelete.mockResolvedValueOnce({ data: { success: true, message: "Course deleted" } });
    const result = await deleteTutorCourse("course-1");
    expect(result.success).toBe(true);
  });
});
