import axiosInstance from "./axios-instance";
import { API } from "./endpoints";

export const register = async (data: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: "student" | "tutor";
}) => {
  try {
    const response = await axiosInstance.post(API.AUTH.REGISTER, data);
    return response.data;
  } catch (error: unknown) {
    const err = error as {
      message?: string;
      response?: { data?: { message?: string } };
    };
    throw new Error(
      err?.response?.data?.message || err?.message || "Registration failed"
    );
  }
};

export const login = async (data: { email: string; password: string }) => {
  try {
    const response = await axiosInstance.post(API.AUTH.LOGIN, data);
    return response.data;
  } catch (error: unknown) {
    const err = error as {
      message?: string;
      response?: { data?: { message?: string } };
    };
    throw new Error(err?.response?.data?.message || err?.message || "Login failed");
  }
};
