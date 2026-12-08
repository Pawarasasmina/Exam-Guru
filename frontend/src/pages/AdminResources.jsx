import { useUiText } from "../locales/ui";
import { useTranslation } from "react-i18next";
import { useLayoutEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Plus, Copy, Settings2 } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
import ImageUpload from "../components/admin/ImageUpload";
import QuestionEditor, {
  newQuestion,
} from "../components/admin/QuestionEditor";
import "../features/examination/examination.css";
function ErrorBox({ error }) {
  return error ? (
    <p className="error-box" role="alert">
      {errorMessage(error)}
    </p>
  ) : null;
}
function Pagination({ page, pages, setPage }) {
  const ui = useUiText();
  return (
    pages > 1 && (
      <div className="pagination">
        <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          {ui("Previous")}
        </Button>
        <span>
          {page}/{pages}
        </span>
        <Button disabled={page >= pages} onClick={() => setPage(page + 1)}>
          {ui("Next")}
        </Button>
      </div>
    )
  );
}
export function Analytics() {
  const ui = useUiText();
  const [days, setDays] = useState(30);
  const query = useQuery({
    queryKey: ["analytics", days],
    queryFn: async () =>
      (await api.get("/admin/analytics", { params: { days } })).data,
  });
  if (query.isPending)
    return <p role="status">{ui("Loading actual examination analytics…")}</p>;
  if (query.isError) return <ErrorBox error={query.error} />;
  return (
    <>
      <div className="resource-toolbar">
        <p>
          {ui(
            "Summary metrics are all-time; the activity chart uses Sri Lanka calendar dates.",
          )}
        </p>
        <select
          aria-label={ui("Analytics period")}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          <option value={7}>{ui("Last 7 days")}</option>
          <option value={30}>{ui("Last 30 days")}</option>
          <option value={90}>{ui("Last 90 days")}</option>
        </select>
      </div>
      <div className="analytics-metrics">
        {[
          ["Attempts", query.data.attempts],
          ["Active attempts", query.data.active],
          ["Completed", query.data.finalized],
          ["Average score", `${query.data.averagePercentage}%`],
          ["Completion rate", `${query.data.completionRate}%`],
          ["Paper library", query.data.papers],
        ].map(([label, value]) => (
          <article key={label}>
            <span>{ui(label)}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <section className="resource-card">
        <h2>{ui("Attempts over time")}</h2>
        {query.data.trend.length ? (
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={query.data.trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis allowDecimals={false} fontSize={11} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="attempts"
                  stroke="#6d5bd0"
                  fill="#ede9fe"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-state">
            <h3>{ui("No attempts in this period")}</h3>
            <p>
              {ui(
                "Real candidate activity will appear once examinations are taken.",
              )}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
export function QuestionBank() {
  const ui = useUiText();
  const { i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState(null);
  const [question, setQuestion] = useState(null);
  const [language, setLanguage] = useState("en");
  const [tags, setTags] = useState("");
  const cards = useRef(new Map());
  const returnToQuestion = useRef(null);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["question-bank", page, search],
    queryFn: async () =>
      (await api.get("/admin/question-bank", { params: { page, search } }))
        .data,
  });
  const save = useMutation({
    mutationFn: (status) =>
      api[edit ? "put" : "post"](
        edit ? `/admin/question-bank/${edit}` : "/admin/question-bank",
        {
          question,
          language,
          tags: tags
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean),
          status,
        },
      ),
    onSuccess: async (response, status) => {
      await client.invalidateQueries({ queryKey: ["question-bank"] });
      returnToQuestion.current =
        status === "draft" ? response.data.item._id : null;
      setQuestion(null);
    },
  });
  useLayoutEffect(() => {
    if (question || !returnToQuestion.current) return;
    const card = cards.current.get(returnToQuestion.current);
    if (!card) {
      returnToQuestion.current = null;
      return;
    }
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: "center", behavior: "instant" });
    returnToQuestion.current = null;
  }, [question, query.data]);
  const begin = (item) => {
    save.reset();
    setEdit(item?._id || null);
    setQuestion(item?.question || newQuestion());
    setLanguage(item?.language || "en");
    setTags(item?.tags?.join(", ") || "");
  };
  return (
    <>
      <div className="resource-toolbar">
        <input
          aria-label={ui("Search question bank")}
          placeholder={ui("Search questions…")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Button onClick={() => begin(null)}>
          <Plus size={16} />
          {ui("New bank question")}
        </Button>
      </div>
      <ErrorBox error={save.error} />
      {question ? (
        <div className="content-form builder-form" lang={language}>
          <div className="form-row">
            <label>
              {ui("Language")}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English</option>
                <option value="si">සිංහල</option>
              </select>
            </label>
            <label>
              {ui("Subject tags (comma separated)")}
              <input value={tags} onChange={(e) => setTags(e.target.value)} />
            </label>
          </div>
          <QuestionEditor
            question={question}
            index={0}
            count={1}
            onChange={setQuestion}
            onDelete={() => setQuestion(null)}
            onDuplicate={() => {
              setEdit(null);
              setQuestion({ ...question, id: crypto.randomUUID() });
            }}
            onMove={() => {}}
            si={i18n.language === "si"}
          />
          <div className="form-actions">
            <Button
              disabled={save.isPending}
              onClick={() => save.mutate("draft")}
            >
              {ui("Save to bank")}
            </Button>
            {edit && (
              <Button
                variant="secondary"
                disabled={save.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      ui(
                        "Archive this bank question? Existing paper snapshots will not change.",
                      ),
                    )
                  )
                    save.mutate("archived");
                }}
              >
                {ui("Archive question")}
              </Button>
            )}
            <Button variant="secondary" onClick={() => setQuestion(null)}>
              {ui("Cancel")}
            </Button>
          </div>
        </div>
      ) : query.isPending ? (
        <p role="status">{ui("Loading question bank…")}</p>
      ) : query.isError ? (
        <ErrorBox error={query.error} />
      ) : (
        <>
          <div className="bank-grid">
            {query.data.items.map((item) => (
              <article
                className="resource-card bank-card"
                lang={item.language}
                key={item._id}
                tabIndex={-1}
                ref={(node) => {
                  if (node) cards.current.set(item._id, node);
                  else cards.current.delete(item._id);
                }}
              >
                <span className="eyebrow">
                  {ui(item.question.type.replaceAll("_", " "))} ·{" "}
                  {item.language} · {item.question.marks}
                  {ui(" marks")}
                </span>
                <h2>{item.question.text || ui("Untitled question")}</h2>
                <p>{item.tags.join(" · ")}</p>
                <Button variant="secondary" onClick={() => begin(item)}>
                  {ui("Edit / preview")}
                </Button>
              </article>
            ))}
          </div>
          {!query.data.total && (
            <div className="empty-state">
              <h2>{ui("Your reusable question library")}</h2>
              <p>
                {ui(
                  "Create questions here, then add independent snapshots to paper drafts.",
                )}
              </p>
            </div>
          )}
          <Pagination page={page} pages={query.data.pages} setPage={setPage} />
        </>
      )}
    </>
  );
}
export function MediaLibrary() {
  const ui = useUiText();
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const query = useQuery({
    queryKey: ["media-library", page],
    queryFn: async () =>
      (await api.get("/admin/media", { params: { page } })).data,
  });
  return (
    <>
      <div className="resource-toolbar">
        <p>
          {ui(
            "PNG, JPEG or WebP · up to 5 MB. Existing image URLs remain valid.",
          )}
        </p>
        <ImageUpload
          label={ui("Media image")}
          allowLibrary={false}
          disabled={!query.data?.uploadConfigured}
          onChange={() => setMessage("Image uploaded to your media library.")}
        />
      </div>
      {query.data && !query.data.uploadConfigured && (
        <p className="admin-notice">
          {ui(
            "Set the three Cloudinary variables in backend/.env to enable uploads. You can still use existing HTTPS image URLs.",
          )}
        </p>
      )}
      <ErrorBox error={query.error} />
      {message && (
        <p className="save-success" role="status">
          {ui(message)}
        </p>
      )}
      <div className="media-grid">
        {query.data?.items.map((item) => (
          <article className="resource-card" key={item._id}>
            <img
              loading="lazy"
              src={item.url}
              alt={ui("Uploaded examination media")}
            />
            <p>
              {item.width} × {item.height} · {Math.ceil(item.bytes / 1024)} KB
            </p>
            <Button
              variant="secondary"
              onClick={() =>
                navigator.clipboard
                  .writeText(item.url)
                  .then(() => setMessage("Image URL copied."))
                  .catch(() =>
                    setMessage("Clipboard unavailable. Select the URL below."),
                  )
              }
            >
              <Copy size={15} />
              {ui("Copy URL")}
            </Button>
            <input
              aria-label={ui("Media image URL")}
              readOnly
              value={item.url}
              onFocus={(e) => e.target.select()}
            />
          </article>
        ))}
      </div>
      {query.data?.total === 0 && (
        <div className="empty-state">
          <h2>{ui("Your media library is empty")}</h2>
          <p>
            {ui(
              "Upload original or authorized examination images when storage is configured.",
            )}
          </p>
        </div>
      )}
      <Pagination page={page} pages={query.data?.pages} setPage={setPage} />
    </>
  );
}
function SettingsForm({ initial }) {
  const ui = useUiText();
  const [value, setValue] = useState(initial.value);
  const [revision, setRevision] = useState(initial.revision);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => api.put("/admin/settings", { value, revision }),
    onSuccess: ({ data }) => {
      setRevision(data.revision);
      client.invalidateQueries({ queryKey: ["public-settings"] });
    },
  });
  return (
    <form
      className="content-form builder-form"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <p className="field-hint">
        {ui(
          "Public text is rendered as plain text, without executable HTML. Leave a section blank to use the platform default.",
        )}
      </p>
      <label>
        {ui("Public contact email")}
        <input
          type="email"
          value={value.contactEmail}
          onChange={(e) => setValue({ ...value, contactEmail: e.target.value })}
        />
      </label>
      {["about", "privacy", "terms"].map((key) => (
        <label key={key}>
          {ui(key[0].toUpperCase() + key.slice(1))}
          {ui(" content")}
          <textarea
            rows={6}
            value={value[key]}
            onChange={(e) => setValue({ ...value, [key]: e.target.value })}
          />
        </label>
      ))}
      <ErrorBox error={mutation.error} />
      {mutation.isSuccess && (
        <p role="status" className="save-success">
          {ui("Platform settings saved.")}
        </p>
      )}
      <Button disabled={mutation.isPending}>
        <Settings2 size={16} />
        {ui("Save settings")}
      </Button>
    </form>
  );
}
export function Settings() {
  const ui = useUiText();
  const query = useQuery({
    queryKey: ["platform-settings"],
    queryFn: async () => (await api.get("/admin/settings")).data,
  });
  return query.isPending ? (
    <p role="status">{ui("Loading settings…")}</p>
  ) : query.isError ? (
    <ErrorBox error={query.error} />
  ) : (
    <SettingsForm initial={query.data} />
  );
}
export function AuditLogs() {
  const ui = useUiText();
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["audit-logs", page],
    queryFn: async () =>
      (await api.get("/admin/audit-logs", { params: { page } })).data,
  });
  return query.isPending ? (
    <p role="status">{ui("Loading audit history…")}</p>
  ) : query.isError ? (
    <ErrorBox error={query.error} />
  ) : (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{ui("Administrator")}</th>
              <th>{ui("Action")}</th>
              <th>{ui("Resource")}</th>
              <th>{ui("Time")}</th>
            </tr>
          </thead>
          <tbody>
            {query.data.items.map((item) => (
              <tr key={item._id}>
                <td>{item.admin?.name || ui("Historical administrator")}</td>
                <td>
                  {item.method} · {item.status}
                </td>
                <td className="audit-path">{item.path}</td>
                <td>{new Date(item.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!query.data.total && (
        <p className="empty-state">
          {ui("No administrative changes recorded yet.")}
        </p>
      )}
      <Pagination page={page} pages={query.data.pages} setPage={setPage} />
    </>
  );
}
export function Administrators() {
  const ui = useUiText();
  const [form, setForm] = useState(null);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["administrators"],
    queryFn: async () => (await api.get("/admin/administrators")).data,
  });
  const create = useMutation({
    mutationFn: () => api.post("/admin/administrators", form),
    onSuccess: () => {
      setForm(null);
      client.invalidateQueries({ queryKey: ["administrators"] });
    },
  });
  const change = useMutation({
    mutationFn: (item) =>
      api.patch(`/admin/administrators/${item._id}`, {
        active: !item.active,
        role: item.role,
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["administrators"] }),
  });
  return (
    <>
      <div className="resource-toolbar">
        <p>
          {ui(
            "Account changes revoke existing sessions. Your own access must be changed by another Super Admin.",
          )}
        </p>
        <Button
          onClick={() =>
            setForm({
              name: "",
              email: "",
              password: "",
              role: "content_manager",
            })
          }
        >
          <Plus size={16} />
          {ui("Add administrator")}
        </Button>
      </div>
      <ErrorBox error={change.error || create.error || query.error} />
      {form && (
        <form
          className="content-form builder-form"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          {["name", "email", "password"].map((key) => (
            <label key={key}>
              {ui(key)}
              <input
                required
                autoComplete={key === "password" ? "new-password" : "off"}
                type={
                  key === "email"
                    ? "email"
                    : key === "password"
                      ? "password"
                      : "text"
                }
                minLength={key === "password" ? 14 : 2}
                maxLength={key === "password" ? 128 : 100}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          ))}
          <label>
            {ui("Role")}
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="super_admin">{ui("Super Admin")}</option>
              <option value="content_manager">{ui("Content Manager")}</option>
              <option value="question_editor">{ui("Question Editor")}</option>
            </select>
          </label>
          <div className="form-actions">
            <Button disabled={create.isPending}>{ui("Create account")}</Button>
            <Button
              variant="secondary"
              type="button"
              onClick={() => setForm(null)}
            >
              {ui("Cancel")}
            </Button>
          </div>
        </form>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{ui("Administrator")}</th>
              <th>{ui("Role")}</th>
              <th>{ui("Status")}</th>
              <th>{ui("Access")}</th>
            </tr>
          </thead>
          <tbody>
            {query.data?.items.map((item) => (
              <tr key={item._id}>
                <td>
                  <strong>{item.name}</strong>
                  <small className="table-subtitle">{item.email}</small>
                </td>
                <td>{ui(item.role.replaceAll("_", " "))}</td>
                <td>{item.active ? ui("Active") : ui("Inactive")}</td>
                <td>
                  <Button
                    variant="secondary"
                    disabled={change.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `${ui(item.active ? "Deactivate" : "Reactivate")} ${item.name}?`,
                        )
                      )
                        change.mutate(item);
                    }}
                  >
                    {item.active ? ui("Deactivate") : ui("Reactivate")}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
const titles = {
  analytics: [
    "Analytics",
    "Understand preparation through real activity and results.",
  ],
  "question-bank": [
    "Question bank",
    "Create once, reuse independent snapshots in your paper drafts.",
  ],
  media: ["Media library", "Your authorized examination images in one place."],
  settings: [
    "Platform settings",
    "Maintain your public contact information and platform content.",
  ],
  "audit-logs": [
    "Audit history",
    "A record of successful administrative changes, without passwords or tokens.",
  ],
  administrators: ["Administrators", "Manage authorized access to Exam Guru."],
};
export default function AdminResources({ screen }) {
  const ui = useUiText();
  const Component = {
    analytics: Analytics,
    "question-bank": QuestionBank,
    media: MediaLibrary,
    settings: Settings,
    "audit-logs": AuditLogs,
    administrators: Administrators,
  }[screen];
  return (
    <section>
      <div className="workspace-heading">
        <div>
          <p className="eyebrow">{ui("EXAM GURU WORKSPACE")}</p>
          <h1>{ui(titles[screen][0])}</h1>
          <p>{ui(titles[screen][1])}</p>
        </div>
      </div>
      <Component />
    </section>
  );
}
