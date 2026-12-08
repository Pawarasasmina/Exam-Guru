import axios from "axios";
import i18n from "../locales/i18n";
import { translateUiText } from "../locales/ui";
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
export const errorMessage = (error) => {
  const message =
    error.response?.data?.error || "Unable to connect. Please try again.";
  if (i18n.language !== "si") return message;
  const translated = translateUiText(message, true);
  if (translated !== message) return translated;
  return (
    {
      400: "ඇතුළත් කළ දත්ත පරීක්ෂා කර නැවත උත්සාහ කරන්න.",
      401: "ඔබගේ සැසිය කල් ඉකුත් වී ඇත. නැවත පිවිසෙන්න හෝ විභාග පිටුවෙන් ආරම්භ කරන්න.",
      403: "මෙම ක්‍රියාව සඳහා ඔබට අවසර නැත.",
      404: "ඉල්ලූ අන්තර්ගතය හමු නොවීය.",
      409: "දත්ත වෙනස් වී ඇත. පිටුව නැවත පූරණය කර උත්සාහ කරන්න.",
      429: "ඉල්ලීම් වැඩියි. මඳ වේලාවක් රැඳී සිට නැවත උත්සාහ කරන්න.",
    }[error.response?.status] || "ඉල්ලීම සම්පූර්ණ කළ නොහැක. නැවත උත්සාහ කරන්න."
  );
};
