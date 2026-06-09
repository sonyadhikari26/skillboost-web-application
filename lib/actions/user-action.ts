"use server";

import axiosInstance from "@/lib/api/axios-instance";
import { API } from "@/lib/api/endpoints";
import { clearAuthCookies, getTokenCookie } from "@/lib/cookies";
import { redirect } from "next/navigation";

export interface UserProfile {
  _id: string;
  email: string;
  name: string;
  role: "student" | "tutor";
  createdAt: string;
  updatedAt: string;
}

export interface TutorResources {
  message: string;
  resources: string[];
}

async function authHeaders() {
  const token = await getTokenCookie();
  if (!token) {
    return null;
  }
  return { Authorization: `Bearer ${token}` };
}

export async function fetchProfile(): Promise<UserProfile> {
  const headers = await authHeaders();
  if (!headers) {
    redirect("/login");
  }

  try {
    const response = await axiosInstance.get(API.AUTH.ME, { headers });
    if (response.data?.success) {
      return response.data.data;
    }
  } catch {
    await clearAuthCookies();
    redirect("/login");
  }

  redirect("/login");
}

export async function fetchTutorResources(): Promise<TutorResources | null> {
  const headers = await authHeaders();
  if (!headers) {
    return null;
  }

  try {
    const response = await axiosInstance.get(API.AUTH.TUTOR_RESOURCES, {
      headers,
    });
    if (response.data?.success) {
      return response.data.data;
    }
  } catch {
    return null;
  }

  return null;
}
