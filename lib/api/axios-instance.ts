import axios from "axios";

export const API_BASE_URL =
  typeof window === "undefined"
    ? process.env.BACKEND_API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "http://127.0.0.1:5000"
    : process.env.NEXT_PUBLIC_API_BASE_URL || "";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
});

export default axiosInstance;
