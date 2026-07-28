"use server";

import axiosInstance from "@/lib/api/axios-instance";
import { API } from "@/lib/api/endpoints";
import { getTokenCookie } from "@/lib/cookies";
import { redirect } from "next/navigation";

async function authHeaders() {
  const token = await getTokenCookie();
  if (!token) redirect("/login");
  return { Authorization: `Bearer ${token}` };
}

async function resolveCourseImageUrl(
  formData: FormData,
  headers: { Authorization: string }
): Promise<string> {
  let imageUrl = String(formData.get("imageUrl") || "").trim();
  const courseImage = formData.get("courseImage");

  if (
    courseImage &&
    typeof courseImage === "object" &&
    "size" in courseImage &&
    Number(courseImage.size) > 0
  ) {
    const uploadData = new FormData();
    uploadData.append("courseImage", courseImage);
    const uploadResponse = await axiosInstance.post(API.COURSES.UPLOAD_IMAGE, uploadData, {
      headers,
    });
    const uploadedUrl = uploadResponse.data?.data?.url;
    if (typeof uploadedUrl === "string" && uploadedUrl.trim()) {
      imageUrl = uploadedUrl.trim();
    }
  }

  return imageUrl;
}

export interface TutorCourseDetails {
  _id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  tag?: string;
  category?: string;
  difficulty?: "beginner" | "intermediate" | "advanced";
  durationHours?: number;
  isPublished?: boolean;
}

export async function fetchTutorCourseById(courseId: string): Promise<TutorCourseDetails | null> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(`${API.COURSES.LIST}/${courseId}`, { headers });
    if (response.data?.success) return response.data.data as TutorCourseDetails;
  } catch {
    // ignored
  }
  return null;
}

export async function updateTutorCourse(courseId: string, formData: FormData) {
  const headers = await authHeaders();
  const title = String(formData.get("title") || "").trim();
  if (!title) return { success: false, message: "Course title is required" };

  try {
    const imageUrl = await resolveCourseImageUrl(formData, headers);
    const response = await axiosInstance.put(
      `${API.COURSES.LIST}/${courseId}`,
      {
        title,
        description: String(formData.get("description") || ""),
        imageUrl: imageUrl || undefined,
        tag: String(formData.get("tag") || "General"),
        category: String(formData.get("category") || "General"),
        difficulty: String(formData.get("difficulty") || "beginner"),
        durationHours: Number(formData.get("durationHours") || 1),
        isPublished: formData.get("isPublished") === "on",
      },
      { headers }
    );
    return { success: Boolean(response.data?.success), message: response.data?.message || "Course updated" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to update course" };
  }
}

export async function deleteTutorCourse(courseId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.delete(`${API.COURSES.LIST}/${courseId}`, { headers });
    return { success: Boolean(response.data?.success), message: response.data?.message || "Course deleted" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to delete course" };
  }
}

export async function createTutorCourse(formData: FormData) {
  const headers = await authHeaders();
  const title = String(formData.get("title") || "").trim();
  const lessonTitle = String(formData.get("lessonTitle") || "").trim();
  const lessonContent = String(formData.get("lessonContent") || "").trim();

  if (!title) return { success: false, message: "Course title is required" };

  try {
    const imageUrl = await resolveCourseImageUrl(formData, headers);

    const response = await axiosInstance.post(
      API.COURSES.LIST,
      {
        title,
        description: String(formData.get("description") || ""),
        imageUrl: imageUrl || undefined,
        tag: String(formData.get("tag") || "General"),
        category: String(formData.get("category") || "General"),
        difficulty: String(formData.get("difficulty") || "beginner"),
        durationHours: Number(formData.get("durationHours") || 1),
        learningObjectives: String(formData.get("learningObjectives") || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        modules: lessonTitle
          ? [
              {
                title: "Getting Started",
                description: "Core course module",
                order: 1,
                lessons: [
                  {
                    title: lessonTitle,
                    description: "First lesson",
                    content: lessonContent,
                    imageUrl: String(formData.get("lessonImageUrl") || "") || undefined,
                    durationMinutes: Number(formData.get("durationMinutes") || 20),
                    isPreview: true,
                    attachments: [],
                  },
                ],
              },
            ]
          : [],
        isPublished: formData.get("isPublished") === "on",
      },
      { headers }
    );
    return { success: Boolean(response.data?.success), message: response.data?.message || "Course saved" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to save course" };
  }
}

export async function fetchTutorAssignments() {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.DASHBOARD.TUTOR_ASSIGNMENTS, { headers });
    if (response.data?.success) return response.data.data as Array<{
      id: string;
      title: string;
      courseTitle: string;
      dueDate: string;
      status: string;
      maxScore: number;
    }>;
  } catch {
    // ignored
  }
  return [];
}

export interface TutorAssignmentDetails {
  id: string;
  courseId: string;
  title: string;
  description: string;
  courseTitle: string;
  dueDate: string;
  maxScore: number;
  isPublished: boolean;
}

export async function fetchTutorAssignmentById(assignmentId: string): Promise<TutorAssignmentDetails | null> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(`${API.DASHBOARD.TUTOR_ASSIGNMENTS}/${assignmentId}`, { headers });
    if (response.data?.success) return response.data.data as TutorAssignmentDetails;
  } catch {
    // ignored
  }
  return null;
}

export async function updateTutorAssignment(assignmentId: string, formData: FormData) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.put(
      `${API.DASHBOARD.TUTOR_ASSIGNMENTS}/${assignmentId}`,
      {
        title: String(formData.get("title") || ""),
        description: String(formData.get("description") || ""),
        dueDate: String(formData.get("dueDate") || ""),
        maxScore: Number(formData.get("maxScore") || 100),
        isPublished: formData.get("isPublished") === "on",
      },
      { headers }
    );
    return { success: Boolean(response.data?.success), message: response.data?.message || "Assignment updated" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to update assignment" };
  }
}

export async function deleteTutorAssignment(assignmentId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.delete(`${API.DASHBOARD.TUTOR_ASSIGNMENTS}/${assignmentId}`, { headers });
    return { success: Boolean(response.data?.success), message: response.data?.message || "Assignment deleted" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to delete assignment" };
  }
}

export interface TutorSubmission {
  id: string;
  student: { id: string; name: string; email: string; profileImage?: string };
  fileUrl: string;
  fileName: string;
  notes: string;
  status: string;
  grade: number | null;
  feedback: string;
  submittedAt: string;
}

export async function fetchSubmissionsForAssignment(assignmentId: string): Promise<TutorSubmission[]> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(
      `${API.DASHBOARD.TUTOR_ASSIGNMENTS}/${assignmentId}/submissions`,
      { headers }
    );
    if (response.data?.success) return response.data.data as TutorSubmission[];
  } catch {
    // ignored
  }
  return [];
}

export async function gradeSubmission(submissionId: string, data: { grade: number; feedback?: string }) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.patch(
      `${API.DASHBOARD.TUTOR_SUBMISSIONS}/${submissionId}/grade`,
      data,
      { headers }
    );
    return { success: Boolean(response.data?.success), message: response.data?.message || "Submission graded" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to grade submission" };
  }
}

export async function createTutorAssignment(formData: FormData) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(
      API.DASHBOARD.TUTOR_ASSIGNMENTS,
      {
        courseId: String(formData.get("courseId") || ""),
        title: String(formData.get("title") || ""),
        description: String(formData.get("description") || ""),
        dueDate: String(formData.get("dueDate") || ""),
        maxScore: Number(formData.get("maxScore") || 100),
        isPublished: formData.get("isPublished") === "on",
      },
      { headers }
    );
    return { success: Boolean(response.data?.success), message: response.data?.message || "Assignment saved" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to save assignment" };
  }
}

export interface TutorMaterialDetails {
  id: string;
  courseId: string;
  title: string;
  description: string;
  courseTitle: string;
  type: string;
  fileUrl: string;
  previewUrl: string;
  isPublished: boolean;
}

export async function fetchTutorMaterialById(resourceId: string): Promise<TutorMaterialDetails | null> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(`${API.DASHBOARD.TUTOR_MATERIALS}/${resourceId}`, { headers });
    if (response.data?.success) return response.data.data as TutorMaterialDetails;
  } catch {
    // ignored
  }
  return null;
}

export async function updateTutorMaterial(resourceId: string, formData: FormData) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.put(
      `${API.DASHBOARD.TUTOR_MATERIALS}/${resourceId}`,
      {
        title: String(formData.get("title") || ""),
        description: String(formData.get("description") || ""),
        type: String(formData.get("type") || "document"),
        fileUrl: String(formData.get("fileUrl") || ""),
        previewUrl: String(formData.get("previewUrl") || ""),
        isPublished: formData.get("isPublished") === "on",
      },
      { headers }
    );
    return { success: Boolean(response.data?.success), message: response.data?.message || "Resource updated" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to update resource" };
  }
}

export async function deleteTutorMaterial(resourceId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.delete(`${API.DASHBOARD.TUTOR_MATERIALS}/${resourceId}`, { headers });
    return { success: Boolean(response.data?.success), message: response.data?.message || "Resource deleted" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to delete resource" };
  }
}

export async function createTutorMaterial(formData: FormData) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(
      API.DASHBOARD.TUTOR_MATERIALS,
      {
        courseId: String(formData.get("courseId") || ""),
        title: String(formData.get("title") || ""),
        description: String(formData.get("description") || ""),
        type: String(formData.get("type") || "document"),
        fileUrl: String(formData.get("fileUrl") || ""),
        previewUrl: String(formData.get("previewUrl") || ""),
        isPublished: formData.get("isPublished") === "on",
      },
      { headers }
    );
    return { success: Boolean(response.data?.success), message: response.data?.message || "Resource saved" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err.response?.data?.message || "Unable to save resource" };
  }
}
