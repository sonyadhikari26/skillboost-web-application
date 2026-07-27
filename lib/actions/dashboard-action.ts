"use server";

import axiosInstance from "@/lib/api/axios-instance";
import { API } from "@/lib/api/endpoints";
import { getTokenCookie } from "@/lib/cookies";
import { redirect } from "next/navigation";

export interface DashboardCourseSummary {
  id: string;
  title: string;
  progress?: number;
  tag?: string;
  imageUrl?: string;
  tutorName?: string;
  enrolled?: number;
  completionRate?: number;
}

export interface DashboardSessionSummary {
  id: string;
  title: string;
  when: string;
  type: string;
}

export interface StudentDashboardSummary {
  stats: {
    activeCourses: number;
    hoursLearned: number;
    tasksDue: number;
    completionRate: number;
  };
  courses: DashboardCourseSummary[];
  upcomingSessions: DashboardSessionSummary[];
  notifications: string[];
  assignments: Array<{
    id: string;
    title: string;
    courseTitle: string;
    dueDate: string;
    status: "due-soon" | "upcoming" | "completed";
  }>;
  materials: Array<{
    id: string;
    title: string;
    subtitle: string;
    courseTitle: string;
    type: string;
    url?: string;
  }>;
  studyGroups: Array<{
    id: string;
    title: string;
    subtitle: string;
    membersCount: number;
    nextMeeting: string;
  }>;
  messages: Array<{
    id: string;
    name: string;
    message: string;
    time: string;
    unread: boolean;
    courseTitle?: string;
  }>;
  profile: {
    name: string;
    email: string;
    role: string;
    photoUrl?: string;
    headline: string;
    organization: string;
    program: string;
    bio: string;
    gpa: string;
    credits: string;
    portfolio: string[];
  };
}

export interface TutorDashboardSummary {
  stats: {
    managedCourses: number;
    enrolledStudents: number;
    activeStudents: number;
    avgCompletionRate: number;
  };
  courses: DashboardCourseSummary[];
  upcomingSessions: DashboardSessionSummary[];
  notifications: string[];
  students: Array<{
    id: string;
    name: string;
    email: string;
    courseTitle: string;
    progress: number;
    status: string;
    photoUrl?: string;
  }>;
  materials: Array<{
    id: string;
    title: string;
    subtitle: string;
    courseTitle: string;
    type: string;
    url?: string;
  }>;
  messages: Array<{
    id: string;
    name: string;
    message: string;
    time: string;
    unread: boolean;
    courseTitle?: string;
  }>;
  profile: {
    name: string;
    email: string;
    role: string;
    photoUrl?: string;
    headline: string;
    expertise: string;
    bio: string;
    studentsCount: string;
    coursesCount: string;
    rating: string;
    portfolio: string[];
  };
}

export interface StudentDashboardCourse {
  id: string;
  title: string;
  tag: string;
  imageUrl?: string;
  progress: number;
  tutorName?: string;
  status: string;
  nextSession: string;
  lastUpdated: string;
}

export interface StudentDashboardAssignment {
  id: string;
  title: string;
  courseTitle: string;
  dueDate: string;
  status: "due-soon" | "upcoming" | "completed";
}

export interface StudentDashboardMaterial {
  id: string;
  title: string;
  subtitle: string;
  courseTitle: string;
  type: string;
  url?: string;
}

export interface TutorDashboardCourse {
  id: string;
  title: string;
  description: string;
  tag: string;
  imageUrl?: string;
  enrolledStudents: number;
  completionRate: number;
  isPublished: boolean;
}

export interface TutorDashboardStudent {
  id: string;
  name: string;
  email: string;
  courseTitle: string;
  progress: number;
  status: string;
  photoUrl?: string;
}

export interface CourseCatalogItem {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  tag?: string;
  isPublished: boolean;
}

function uniqueCourses<T extends { id: string; title?: string }>(courses: T[]) {
  const seen = new Set<string>();
  return courses.filter((course) => {
    const key = course.id || course.title?.trim().toLowerCase() || "";
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export interface DashboardSummaryResponse {
  role: "student" | "tutor" | "admin";
  profile: {
    enrolledCourses?: number;
    totalStudents?: number;
  };
  summary: StudentDashboardSummary | TutorDashboardSummary;
}

async function fetchDashboardSection<T>(endpoint: string): Promise<T> {
  const token = await getTokenCookie();

  if (!token) {
    redirect("/login");
  }

  try {
    const response = await axiosInstance.get(endpoint, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.data?.success) {
      const data = response.data.data;
      if (
        Array.isArray(data) &&
        (endpoint === API.DASHBOARD.STUDENT_COURSES || endpoint === API.DASHBOARD.TUTOR_COURSES)
      ) {
        return uniqueCourses(data as Array<{ id: string; title?: string }>) as T;
      }
      return data as T;
    }
  } catch {
    return [] as T;
  }

  return [] as T;
}

export async function fetchDashboardSummary(): Promise<DashboardSummaryResponse> {
  const token = await getTokenCookie();

  if (!token) {
    redirect("/login");
  }

  try {
    const response = await axiosInstance.get(API.DASHBOARD.SUMMARY, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.data?.success) {
      const data = response.data.data as DashboardSummaryResponse;
      data.summary.courses = uniqueCourses(data.summary.courses);
      return data;
    }
  } catch {
    return {
      role: "student",
      profile: {},
      summary: {
        stats: { activeCourses: 0, hoursLearned: 0, tasksDue: 0, completionRate: 0 },
        courses: [],
        upcomingSessions: [],
        notifications: [],
        assignments: [],
        materials: [],
        studyGroups: [],
        messages: [],
        profile: {
          name: "Student",
          email: "",
          role: "student",
          headline: "Active learner",
          organization: "SkillBoost University",
          program: "General studies",
          bio: "Start a course to see your dashboard update.",
          gpa: "0.00",
          credits: "0",
          portfolio: [],
        },
      },
    };
  }

  return {
    role: "student",
    profile: {},
    summary: {
      stats: { activeCourses: 0, hoursLearned: 0, tasksDue: 0, completionRate: 0 },
      courses: [],
      upcomingSessions: [],
      notifications: [],
      assignments: [],
      materials: [],
      studyGroups: [],
      messages: [],
      profile: {
        name: "Student",
        email: "",
        role: "student",
        headline: "Active learner",
        organization: "SkillBoost University",
        program: "General studies",
        bio: "Start a course to see your dashboard update.",
        gpa: "0.00",
        credits: "0",
        portfolio: [],
      },
    },
  };
}

export async function fetchStudentDashboardCourses() {
  return fetchDashboardSection<StudentDashboardCourse[]>(API.DASHBOARD.STUDENT_COURSES);
}

export async function fetchStudentDashboardAssignments() {
  return fetchDashboardSection<StudentDashboardAssignment[]>(API.DASHBOARD.STUDENT_ASSIGNMENTS);
}

export async function fetchStudentDashboardMaterials() {
  return fetchDashboardSection<StudentDashboardMaterial[]>(API.DASHBOARD.STUDENT_MATERIALS);
}

export async function fetchCourseCatalog() {
  const token = await getTokenCookie();

  if (!token) {
    redirect("/login");
  }

  try {
    const response = await axiosInstance.get(API.COURSES.LIST, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.data?.success) {
      const data = response.data.data as Array<{
        _id: string;
        title: string;
        description: string;
        imageUrl?: string;
        tag?: string;
        isPublished: boolean;
      }>;

      return uniqueCourses(data.map((course) => ({
        id: course._id,
        title: course.title,
        description: course.description,
        imageUrl: course.imageUrl,
        tag: course.tag,
        isPublished: course.isPublished,
      }))) as CourseCatalogItem[];
    }
  } catch {
    return [] as CourseCatalogItem[];
  }

  return [] as CourseCatalogItem[];
}

export async function fetchTutorDashboardCourses() {
  return fetchDashboardSection<TutorDashboardCourse[]>(API.DASHBOARD.TUTOR_COURSES);
}

export async function fetchTutorDashboardStudents() {
  return fetchDashboardSection<TutorDashboardStudent[]>(API.DASHBOARD.TUTOR_STUDENTS);
}

export async function fetchTutorDashboardMaterials() {
  return fetchDashboardSection<StudentDashboardMaterial[]>(API.DASHBOARD.TUTOR_MATERIALS);
}
