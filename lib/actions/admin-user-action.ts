"use server";

import axiosInstance from "@/lib/api/axios-instance";
import { API } from "@/lib/api/endpoints";
import { getTokenCookie } from "@/lib/cookies";
import type { UserProfile } from "@/lib/actions/user-action";

export type AdminUserInput = {
  name: string;
  email: string;
  role: "student" | "tutor" | "admin";
  password?: string;
  confirmPassword?: string;
};

export type UserListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

async function adminHeaders() {
  const token = await getTokenCookie();
  if (!token) {
    throw new Error("Login required");
  }
  return { Authorization: `Bearer ${token}` };
}

function errorMessage(error: unknown, fallback: string) {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err?.response?.data?.message || err?.message || fallback;
}

export async function listAdminUsers(params: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<{ users: UserProfile[]; meta: UserListMeta }> {
  try {
    const response = await axiosInstance.get(API.ADMIN_USERS, {
      headers: await adminHeaders(),
      params,
    });

    return {
      users: response.data?.data || [],
      meta: response.data?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 },
    };
  } catch (error: unknown) {
    throw new Error(errorMessage(error, "Could not fetch users"));
  }
}

export async function createAdminUser(input: AdminUserInput) {
  try {
    const response = await axiosInstance.post(API.ADMIN_USERS, input, {
      headers: await adminHeaders(),
    });
    return { success: true, message: response.data?.message, data: response.data?.data };
  } catch (error: unknown) {
    return { success: false, message: errorMessage(error, "Could not create user") };
  }
}

export async function updateAdminUser(id: string, input: AdminUserInput) {
  try {
    const payload = input.password ? input : { ...input, password: undefined, confirmPassword: undefined };
    const response = await axiosInstance.patch(`${API.ADMIN_USERS}/${id}`, payload, {
      headers: await adminHeaders(),
    });
    return { success: true, message: response.data?.message, data: response.data?.data };
  } catch (error: unknown) {
    return { success: false, message: errorMessage(error, "Could not update user") };
  }
}

export async function deleteAdminUser(id: string) {
  try {
    const response = await axiosInstance.delete(`${API.ADMIN_USERS}/${id}`, {
      headers: await adminHeaders(),
    });
    return { success: true, message: response.data?.message };
  } catch (error: unknown) {
    return { success: false, message: errorMessage(error, "Could not delete user") };
  }
}
