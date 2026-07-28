"use server";

import { register, login, forgotPassword, resetPassword } from "@/lib/api/auth";
import {
  LoginFormData,
  RegisterFormData,
} from "@/app/(auth)/_components/schema";
import { clearAuthCookies, setTokenCookie, storeUserData } from "@/lib/cookies";
import { redirect } from "next/navigation";

export const handleRegisterUser = async (data: RegisterFormData) => {
  try {
    const result = await register({
      name: data.name,
      email: data.email,
      password: data.password,
      confirmPassword: data.confirmPassword,
      role: data.role,
    });

    if (result.success) {
      return { success: true, message: result.message, data: result.data };
    }

    return { success: false, message: result.message || "Registration failed" };
  } catch (error: unknown) {
    const err = error as Error;
    return { success: false, message: err?.message || "Registration failed" };
  }
};

export const handleLoginUser = async (data: LoginFormData) => {
  try {
    const result = await login(data);

    if (result.success) {
      const user = result.data.user;
      const token = result.data.token;
      await setTokenCookie(token);
      await storeUserData(user);
      return { success: true, message: result.message, data: result.data };
    }

    return { success: false, message: result.message || "Login failed" };
  } catch (error: unknown) {
    const err = error as Error;
    return { success: false, message: err?.message || "Login failed" };
  }
};

export const handleLogoutUser = async () => {
  await clearAuthCookies();
  redirect("/login");
};

export const handleForgotPassword = async (data: { email: string }) => {
  try {
    const result = await forgotPassword(data);
    return { success: true, message: result.message };
  } catch (error: unknown) {
    const err = error as Error;
    return { success: false, message: err?.message || "Could not send reset email" };
  }
};

export const handleResetPassword = async (data: {
  token: string;
  password: string;
  confirmPassword: string;
}) => {
  try {
    const result = await resetPassword(data);
    return { success: true, message: result.message };
  } catch (error: unknown) {
    const err = error as Error;
    return { success: false, message: err?.message || "Could not reset password" };
  }
};