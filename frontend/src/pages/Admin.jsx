import { useUiText } from "../locales/ui";
import { useState, useEffect, lazy } from "react";
import {
  Link,
  useNavigate,
  useLocation,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Brand, Language } from "./Public";
import { Button } from "../components/ui/Button";
import ContentManager from "./ContentManager";
import AdminLayout from "../components/admin/AdminLayout";
import AdminDashboard from "./AdminDashboard";
import CategoryAssignments from "./CategoryAssignments";
import PaperBuilder from "./PaperBuilder";
import AdminAttempts from "./AdminAttempts";
const AdminResources = lazy(() => import("./AdminResources"));
const schema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password").max(128),
});
function Login() {
  const ui = useUiText();
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const mutation = useMutation({
    mutationFn: (values) => api.post("/admin/auth/login", values),
    onSuccess: ({ data }) => {
      client.setQueryData(["admin"], data.admin);
      navigate("/admin", { replace: true });
    },
  });
  return (
    <div className="auth-page">
      <aside className="auth-art">
        <Brand />
        <div>
          <ShieldCheck size={46} />
          <h1>{t("adminIntro")}</h1>
          <p>{t("adminDescription")}</p>
        </div>
        <small>{t("tagline")}</small>
      </aside>
      <main className="auth-main">
        <div className="auth-toolbar">
          <Link to="/">{t("back")}</Link>
          <Language />
        </div>
        <form
          className="login-form"
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
        >
          <span className="eyebrow">{ui("EXAM GURU ADMIN")}</span>
          <h1>{t("login")}</h1>
          <p>{t("adminDescription")}</p>
          <label htmlFor="email">{t("email")}</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            {...register("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <small id="email-error" className="error">
              {ui(errors.email.message)}
            </small>
          )}
          <label htmlFor="password">{t("password")}</label>
          <div className="password-input">
            <input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              {...register("password")}
              aria-invalid={!!errors.password}
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label={t(show ? "hide" : "show")}
            >
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {errors.password && (
            <small className="error">{ui(errors.password.message)}</small>
          )}
          {mutation.isError && (
            <p role="alert" className="error-box">
              {errorMessage(mutation.error)}
            </p>
          )}
          <Button disabled={mutation.isPending}>
            {t(mutation.isPending ? "signingIn" : "signIn")}
          </Button>
        </form>
      </main>
    </div>
  );
}
export default function Admin() {
  const ui = useUiText();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const client = useQueryClient();
  const session = useQuery({
    queryKey: ["admin"],
    queryFn: async () => (await api.get("/admin/auth/me")).data.admin,
    retry: false,
  });
  const logout = useMutation({
    mutationFn: () => api.post("/admin/auth/logout"),
    onSuccess: () => {
      client.setQueryData(["admin"], null);
      navigate("/admin/login", { replace: true });
    },
  });
  useEffect(() => {
    if (!session.data) document.title = `Exam Guru | ${t("login")}`;
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";
    return () => {
      meta.remove();
    };
  }, [t, session.data]);
  useEffect(() => {
    if (
      session.isError &&
      session.error.response?.status === 401 &&
      location.pathname !== "/admin/login"
    )
      navigate("/admin/login", { replace: true });
  }, [session.isError, session.error, location.pathname, navigate]);
  if (session.isPending)
    return (
      <main className="container section" role="status">
        {t("loading")}
      </main>
    );
  if (
    !session.data &&
    (location.pathname === "/admin/login" ||
      session.error?.response?.status === 401)
  )
    return <Login />;
  if (!session.data)
    return (
      <main className="container section">
        <h1>{t("error")}</h1>
        <p role="alert">{errorMessage(session.error || {})}</p>
        <Button onClick={() => session.refetch()}>{t("retry")}</Button>
        <Link className="text-link" to="/">
          {t("returnHome")}
        </Link>
      </main>
    );
  const canManage = ["super_admin", "content_manager"].includes(
    session.data.role,
  );
  const restricted = (
    <div className="admin-notice" role="alert">
      {ui("You do not have permission to manage examination content.")}
    </div>
  );
  return (
    <AdminLayout admin={session.data} canManage={canManage} logout={logout}>
      <Routes>
        <Route
          path="question-bank"
          element={<AdminResources screen="question-bank" />}
        />
        {["analytics", "media"].map((screen) => (
          <Route
            key={screen}
            path={screen}
            element={
              canManage ? <AdminResources screen={screen} /> : restricted
            }
          />
        ))}
        {["settings", "audit-logs", "administrators"].map((screen) => (
          <Route
            key={screen}
            path={screen}
            element={
              session.data.role === "super_admin" ? (
                <AdminResources screen={screen} />
              ) : (
                restricted
              )
            }
          />
        ))}
        <Route
          path="attempts"
          element={
            canManage ? <AdminAttempts role={session.data.role} /> : restricted
          }
        />
        <Route
          path="papers/:id/build"
          element={canManage ? <PaperBuilder /> : restricted}
        />
        <Route index element={<AdminDashboard canManage={canManage} />} />
        <Route path="login" element={<Navigate to="/admin" replace />} />
        <Route
          path="examinations"
          element={<Navigate to="/admin/exam-types" replace />}
        />
        <Route
          path="exam-types"
          element={
            canManage ? (
              <ContentManager key="examinations" kind="examinations" />
            ) : (
              restricted
            )
          }
        />
        <Route
          path="categories"
          element={
            canManage ? (
              <>
                <ContentManager key="categories" kind="categories" />
                <CategoryAssignments />
              </>
            ) : (
              restricted
            )
          }
        />
        <Route
          path="papers"
          element={
            canManage ? (
              <ContentManager key="papers" kind="papers" />
            ) : (
              restricted
            )
          }
        />
        <Route
          path="*"
          element={
            <div className="empty-state">
              <h1>{t("notFound")}</h1>
              <Link className="button" to="/admin">
                {t("returnHome")}
              </Link>
            </div>
          }
        />
      </Routes>
    </AdminLayout>
  );
}
