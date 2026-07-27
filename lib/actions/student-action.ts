"use server";

import axiosInstance from "@/lib/api/axios-instance";
import { API } from "@/lib/api/endpoints";
import { getTokenCookie } from "@/lib/cookies";
import { redirect } from "next/navigation";

async function authHeaders() {
  const token = await getTokenCookie();
  if (!token) {
    redirect("/login");
  }
  return { Authorization: `Bearer ${token}` };
}

export type MyLearningCourse = {
  id: string;
  course: {
    id: string;
    title: string;
    description: string;
    thumbnail: string;
    category: string;
    difficulty: string;
    duration: number;
  };
  status: string;
  progress: number;
  completedLessons: number;
  remainingLessons: number;
  learningHours: number;
  resumeLessonId: string;
};

export type MyLearningResponse = {
  courses: MyLearningCourse[];
  history: Array<{ id: string; type: string; description: string; createdAt: string }>;
};

export type StudentStudyGroup = {
  id: string;
  title: string;
  description: string;
  membersCount: number;
  joined: boolean;
  postsCount: number;
  latestActivityAt: string;
};

export type StudentNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
};

export type StudentResource = {
  id: string;
  title: string;
  description: string;
  courseTitle: string;
  type: string;
  fileUrl: string;
  previewUrl: string;
  downloadable: boolean;
  downloadCount: number;
  isBookmarked: boolean;
};

export type StudentCertificate = {
  id: string;
  courseId: string;
  courseTitle: string;
  certificateNumber: string;
  issuedAt: string;
  previewUrl: string;
  downloadUrl: string;
};

export type StudentProgressOverview = {
  overallProgress: number;
  completedCourses: number;
  activeCourses: number;
  learningHours: number;
  xp: number;
  level: number;
  streak: number;
  courses: Array<{
    courseId: string;
    title: string;
    progress: number;
    completedLessons: number;
    remainingLessons: number;
    learningHours: number;
    weeklyActivity: Array<{ date: string; minutes: number }>;
    monthlyActivity: Array<{ date: string; minutes: number }>;
  }>;
};

export type StudentCatalogCourse = {
  id: string;
  thumbnail?: string;
  bannerUrl?: string;
  title: string;
  description: string;
  tutor: { id: string; name: string; profileImage?: string };
  duration: number;
  difficulty: string;
  category: string;
  rating: number;
  studentsEnrolled: number;
  lessonsCount: number;
  isEnrolled: boolean;
  isBookmarked: boolean;
};

export type StudentCourseDetails = {
  id: string;
  courseBanner?: string;
  thumbnail?: string;
  title: string;
  description: string;
  tutor: { id: string; name: string; email?: string; profileImage?: string; bio?: string };
  learningObjectives: string[];
  modules: Array<{
    id: string;
    title: string;
    description: string;
    order: number;
    lessons: Array<{
      id: string;
      title: string;
      description: string;
      durationMinutes: number;
      isPreview: boolean;
      attachments: Array<{ title: string; url: string; type: string }>;
    }>;
  }>;
  lessonsCount: number;
  resources: Array<{
    id: string;
    title: string;
    description: string;
    type: string;
    fileUrl: string;
    previewUrl: string;
    lessonId?: string;
  }>;
  reviews: Array<{ id: string; studentId: string; rating: number; comment: string; createdAt: string | null }>;
  rating: number;
  ratingsCount: number;
  difficulty: string;
  category: string;
  duration: number;
  studentsEnrolled: number;
  isEnrolled: boolean;
  isBookmarked: boolean;
  progress: number;
};

export type StudentLessonDetails = {
  courseId: string;
  courseTitle: string;
  lesson: {
    id: string;
    moduleId: string;
    moduleTitle: string;
    moduleOrder: number;
    title: string;
    description: string;
    content: string;
    videoUrl: string;
    durationMinutes: number;
    isPreview: boolean;
    attachments: Array<{ title: string; url: string; type: string }>;
  };
  resources: Array<{ id: string; title: string; type: string; fileUrl: string; previewUrl: string }>;
  progress: { overallProgress: number; completedLessons: number; remainingLessons: number; completed: boolean };
};

export type StudentConversation = {
  id: string;
  type: "direct" | "group";
  participant?: { id: string; name: string; profileImage?: string; role?: string; online?: boolean };
  title?: string;
  membersCount?: number;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
};

export type StudentMessage = {
  id: string;
  conversationId: string;
  content: string;
  createdAt: string;
  seen: boolean;
  sender: { id: string; name: string; profileImage?: string; role?: string };
};

export type StudentStudyGroupDetails = {
  id: string;
  title: string;
  description: string;
  joined: boolean;
  membersCount: number;
  posts: Array<{
    id: string;
    content: string;
    likesCount: number;
    liked: boolean;
    author: { id: string; name: string; profileImage?: string };
    comments: Array<{
      id: string;
      content: string;
      author: { id: string; name: string; profileImage?: string };
      createdAt: string;
    }>;
    resources: Array<{ title: string; url: string }>;
    createdAt: string;
  }>;
};

export type StudentAssignmentListItem = {
  id: string;
  title: string;
  description: string;
  courseTitle: string;
  dueDate: string;
  status: "late" | "pending" | "submitted" | "graded" | string;
  grade: number | null;
  feedback: string;
  submissionId?: string;
};

export type StudentAssignmentDetails = {
  id: string;
  title: string;
  description: string;
  courseTitle: string;
  dueDate: string;
  maxScore: number;
  attachments: Array<{ title: string; url: string }>;
  submission: null | {
    id: string;
    fileUrl: string;
    fileName: string;
    notes: string;
    status: string;
    grade: number | null;
    feedback: string;
    submittedAt: string;
  };
};

export async function fetchMyLearning(): Promise<MyLearningResponse> {
  const headers = await authHeaders();

  try {
    const response = await axiosInstance.get(API.STUDENT.MY_LEARNING, { headers });
    if (response.data?.success) {
      return response.data.data as MyLearningResponse;
    }
  } catch {
    // ignored
  }

  return { courses: [], history: [] };
}

export async function fetchStudentCatalog(query?: {
  search?: string;
  category?: string;
  difficulty?: "beginner" | "intermediate" | "advanced";
  sortBy?: "newest" | "popularity" | "rating";
}): Promise<StudentCatalogCourse[]> {
  const headers = await authHeaders();
  const params = Object.fromEntries(
    Object.entries(query ?? {}).filter(([, value]) => typeof value === "string" ? value.trim() : Boolean(value))
  );
  try {
    const response = await axiosInstance.get(API.STUDENT.CATALOG, { headers, params });
    if (response.data?.success) {
      return response.data.data as StudentCatalogCourse[];
    }
  } catch {
    // ignored
  }
  return [];
}

export async function fetchStudentCourseDetails(courseId: string): Promise<StudentCourseDetails | null> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(`${API.STUDENT.CATALOG}/${courseId}`, { headers });
    if (response.data?.success) {
      return response.data.data as StudentCourseDetails;
    }
  } catch {
    // ignored
  }
  return null;
}

export async function fetchStudyGroups(): Promise<StudentStudyGroup[]> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.STUDENT.STUDY_GROUPS, { headers });
    if (response.data?.success) {
      return response.data.data as StudentStudyGroup[];
    }
  } catch {
    // ignored
  }
  return [];
}

export async function fetchStudyGroupDetails(groupId: string): Promise<StudentStudyGroupDetails | null> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(`${API.STUDENT.STUDY_GROUPS}/${groupId}`, { headers });
    if (response.data?.success) {
      return response.data.data as StudentStudyGroupDetails;
    }
  } catch {
    // ignored
  }
  return null;
}

export async function createStudyGroupPost(groupId: string, content: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(`${API.STUDENT.STUDY_GROUPS}/${groupId}/posts`, { content }, { headers });
    if (response.data?.success) return { success: true };
    return { success: false, message: response.data?.message || "Unable to create post" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to create post" };
  }
}

export async function addStudyGroupComment(groupId: string, postId: string, content: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(
      `${API.STUDENT.STUDY_GROUPS}/${groupId}/posts/${postId}/comments`,
      { content },
      { headers }
    );
    if (response.data?.success) return { success: true };
    return { success: false, message: response.data?.message || "Unable to add comment" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to add comment" };
  }
}

export async function toggleStudyGroupLike(groupId: string, postId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(`${API.STUDENT.STUDY_GROUPS}/${groupId}/posts/${postId}/likes`, null, {
      headers,
    });
    if (response.data?.success) return { success: true, data: response.data.data };
    return { success: false, message: response.data?.message || "Unable to update like" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to update like" };
  }
}

export async function shareStudyGroupResource(groupId: string, postId: string, payload: { title: string; url: string }) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(
      `${API.STUDENT.STUDY_GROUPS}/${groupId}/posts/${postId}/resources`,
      payload,
      { headers }
    );
    if (response.data?.success) return { success: true };
    return { success: false, message: response.data?.message || "Unable to share resource" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to share resource" };
  }
}

export async function fetchNotifications(): Promise<StudentNotification[]> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.STUDENT.NOTIFICATIONS, { headers });
    if (response.data?.success) {
      return response.data.data as StudentNotification[];
    }
  } catch {
    // ignored
  }
  return [];
}

export async function markAllNotificationsRead() {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.patch(`${API.STUDENT.NOTIFICATIONS}/read-all`, null, { headers });
    if (response.data?.success) return { success: true };
    return { success: false, message: response.data?.message || "Unable to mark notifications as read" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to mark notifications as read" };
  }
}

export async function clearNotifications() {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.delete(API.STUDENT.NOTIFICATIONS, { headers });
    if (response.data?.success) return { success: true };
    return { success: false, message: response.data?.message || "Unable to clear notifications" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to clear notifications" };
  }
}

export async function fetchResources(search?: string): Promise<StudentResource[]> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.STUDENT.RESOURCES, {
      headers,
      params: search ? { search } : {},
    });
    if (response.data?.success) {
      return response.data.data as StudentResource[];
    }
  } catch {
    // ignored
  }
  return [];
}

export async function trackResourceDownload(resourceId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(`${API.STUDENT.RESOURCES}/${resourceId}/download`, null, { headers });
    if (response.data?.success) return { success: true, data: response.data.data };
    return { success: false, message: response.data?.message || "Unable to track download" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to track download" };
  }
}

export async function fetchCertificates(): Promise<StudentCertificate[]> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.STUDENT.CERTIFICATES, { headers });
    if (response.data?.success) {
      return response.data.data as StudentCertificate[];
    }
  } catch {
    // ignored
  }
  return [];
}

export async function fetchProgressOverview(): Promise<StudentProgressOverview> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.STUDENT.PROGRESS, { headers });
    if (response.data?.success) {
      return response.data.data as StudentProgressOverview;
    }
  } catch {
    // ignored
  }
  return {
    overallProgress: 0,
    completedCourses: 0,
    activeCourses: 0,
    learningHours: 0,
    xp: 0,
    level: 1,
    streak: 0,
    courses: [],
  };
}

export async function fetchAssignments(): Promise<StudentAssignmentListItem[]> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.STUDENT.ASSIGNMENTS, { headers });
    if (response.data?.success) {
      return response.data.data as StudentAssignmentListItem[];
    }
  } catch {
    // ignored
  }
  return [];
}

export async function fetchAssignmentDetails(assignmentId: string): Promise<StudentAssignmentDetails | null> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(`${API.STUDENT.ASSIGNMENTS}/${assignmentId}`, { headers });
    if (response.data?.success) {
      return response.data.data as StudentAssignmentDetails;
    }
  } catch {
    // ignored
  }
  return null;
}

export async function fetchConversations(): Promise<StudentConversation[]> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.STUDENT.CONVERSATIONS, { headers });
    if (response.data?.success) {
      return response.data.data as StudentConversation[];
    }
  } catch {
    // ignored
  }
  return [];
}

export async function fetchMessages(conversationId: string): Promise<StudentMessage[]> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(API.STUDENT.MESSAGES, {
      headers,
      params: { conversationId },
    });
    if (response.data?.success) {
      return response.data.data as StudentMessage[];
    }
  } catch {
    // ignored
  }
  return [];
}

export async function markMessageSeen(messageId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.patch(`${API.STUDENT.MESSAGES}/${messageId}/seen`, null, { headers });
    if (response.data?.success) return { success: true };
    return { success: false, message: response.data?.message || "Unable to mark message as seen" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to mark message as seen" };
  }
}

export async function fetchLesson(courseId: string, lessonId: string): Promise<StudentLessonDetails | null> {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.get(`${API.STUDENT.COURSES}/${courseId}/lessons/${lessonId}`, { headers });
    if (response.data?.success) {
      return response.data.data as StudentLessonDetails;
    }
  } catch {
    // ignored
  }
  return null;
}

export async function completeLesson(courseId: string, lessonId: string, minutesSpent: number) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.patch(
      `${API.STUDENT.COURSES}/${courseId}/lessons/${lessonId}/complete`,
      { minutesSpent },
      { headers }
    );
    if (response.data?.success) return { success: true, data: response.data.data };
    return { success: false, message: response.data?.message || "Unable to complete lesson" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to complete lesson" };
  }
}

export async function markNotificationRead(notificationId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.patch(`${API.STUDENT.NOTIFICATIONS}/${notificationId}/read`, null, { headers });
    if (response.data?.success) {
      return { success: true };
    }
    return { success: false, message: response.data?.message || "Unable to mark notification as read" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to mark notification as read" };
  }
}

export async function deleteNotification(notificationId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.delete(`${API.STUDENT.NOTIFICATIONS}/${notificationId}`, { headers });
    if (response.data?.success) {
      return { success: true };
    }
    return { success: false, message: response.data?.message || "Unable to delete notification" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to delete notification" };
  }
}

export async function enrollInCourse(courseId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(`${API.STUDENT.CATALOG}/${courseId}/enroll`, null, { headers });
    if (response.data?.success) {
      return { success: true, message: response.data.message || "Enrolled successfully" };
    }
    return { success: false, message: response.data?.message || "Unable to enroll" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to enroll" };
  }
}

export async function cancelEnrollment(courseId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.delete(`${API.STUDENT.CATALOG}/${courseId}/enrollment`, { headers });
    if (response.data?.success) {
      return { success: true, message: response.data.message || "Enrollment cancelled" };
    }
    return { success: false, message: response.data?.message || "Unable to cancel enrollment" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to cancel enrollment" };
  }
}

export async function addBookmark(targetId: string, targetType: "course" | "resource") {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(API.STUDENT.BOOKMARKS, { targetId, targetType }, { headers });
    if (response.data?.success) {
      return { success: true, message: response.data.message || "Bookmarked" };
    }
    return { success: false, message: response.data?.message || "Unable to bookmark" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to bookmark" };
  }
}

export async function submitStudentAssignment(assignmentId: string, formData: FormData) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(`${API.STUDENT.ASSIGNMENTS}/${assignmentId}/submission`, formData, {
      headers: {
        ...headers,
        "Content-Type": "multipart/form-data",
      },
    });
    if (response.data?.success) {
      return { success: true, message: response.data.message || "Assignment submitted" };
    }
    return { success: false, message: response.data?.message || "Unable to submit assignment" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to submit assignment" };
  }
}

export async function joinStudyGroup(groupId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(`${API.STUDENT.STUDY_GROUPS}/${groupId}/join`, null, { headers });
    if (response.data?.success) {
      return { success: true, message: response.data.message || "Joined group" };
    }
    return { success: false, message: response.data?.message || "Unable to join group" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to join group" };
  }
}

export async function leaveStudyGroup(groupId: string) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.delete(`${API.STUDENT.STUDY_GROUPS}/${groupId}/leave`, { headers });
    if (response.data?.success) {
      return { success: true, message: response.data.message || "Left group" };
    }
    return { success: false, message: response.data?.message || "Unable to leave group" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to leave group" };
  }
}

export async function sendStudentMessage(payload: {
  content: string;
  receiverId?: string;
  conversationId?: string;
  chatType?: "direct" | "group";
  groupId?: string;
}) {
  const headers = await authHeaders();
  try {
    const response = await axiosInstance.post(API.STUDENT.MESSAGES, payload, { headers });
    if (response.data?.success) {
      return { success: true, message: response.data.message || "Message sent" };
    }
    return { success: false, message: response.data?.message || "Unable to send message" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return { success: false, message: err?.response?.data?.message || "Unable to send message" };
  }
}
