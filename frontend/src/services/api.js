import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  timeout: 15000,
  headers: { "X-Exam-Guru": "1" },
});
export const errorMessage = (error) =>
  error.response?.data?.error || "Unable to connect. Please try again.";
