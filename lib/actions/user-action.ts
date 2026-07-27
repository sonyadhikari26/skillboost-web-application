"use server";

import axiosInstance from "@/lib/api/axios-instance";
import { API } from "@/lib/api/endpoints";
import { getTokenCookie, storeUserData } from "@/lib/cookies";
import { redirect } from "next/navigation";

export interface UserProfile {
  _id: string;
  email: string;
  name: string;
  role: "student" | "tutor" | "admin";
  profileImage?: string;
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
    const response = await axiosInstance.get(API.AUTH.WHOAMI, { headers });
    if (response.data?.success) {
      return response.data.data;
    }
  } catch {
    redirect("/login");
  }

  redirect("/login");
}

export async function updateProfileAction(formData: FormData) {
  const headers = await authHeaders();
  if (!headers) {
    redirect("/login");
  }

  try {
    const response = await axiosInstance.put(API.AUTH.UPDATE, formData, {
      headers,
    });
    if (response.data?.success) {
      await storeUserData(response.data.data);
      return { success: true, message: response.data.message, data: response.data.data };
    }
    return { success: false, message: response.data?.message || "Update failed" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return {
      success: false,
      message: err?.response?.data?.message || "Update failed",
    };
  }
}

export async function updatePasswordAction(data: {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}) {
  const headers = await authHeaders();
  if (!headers) {
    redirect("/login");
  }

  try {
    const response = await axiosInstance.post(
      API.AUTH.CHANGE_PASSWORD,
      {
        currentPassword: data.currentPassword,
        newPassword: data.password,
        confirmPassword: data.confirmPassword,
      },
      { headers }
    );
    if (response.data?.success) {
      return { success: true, message: response.data.message };
    }
    return { success: false, message: response.data?.message || "Password change failed" };
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    return {
      success: false,
      message: err?.response?.data?.message || "Password change failed",
    };
  }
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
