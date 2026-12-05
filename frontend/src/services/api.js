import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  timeout: 15000,
  headers: { "X-Exam-Guru": "1" },
});
// A missing hosting proxy can return index.html with HTTP 200 for API requests.
// Treat that as a connection error rather than letting pages render invalid data.
export function validateApiResponse(response) {
  if (typeof response.data === "string" && response.data !== "") {
    throw new Error(
      "The API returned an unexpected response. Check the API proxy configuration.",
    );
  }
  return response;
}
api.interceptors.response.use(validateApiResponse);
export const errorMessage = (error) =>
  error.response?.data?.error || "Unable to connect. Please try again.";
