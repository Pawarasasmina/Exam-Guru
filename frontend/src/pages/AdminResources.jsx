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
import { Plus, ImagePlus, Copy, Settings2 } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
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
  return (
    pages > 1 && (
      <div className="pagination">
        <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        <span>
          {page}/{pages}
        </span>
        <Button disabled={page >= pages} onClick={() => setPage(page + 1)}>
          Next
        </Button>
      </div>
    )
  );
}
export function Analytics() {
  const [days, setDays] = useState(30);
  const query = useQuery({
    queryKey: ["analytics", days],
    queryFn: async () =>
      (await api.get("/admin/analytics", { params: { days } })).data,
  });
  if (query.isPending)
    return <p role="status">Loading actual examination analytics…</p>;
  if (query.isError) return <ErrorBox error={query.error} />;
  return (
    <>
      <div className="resource-toolbar">
        <p>
          Summary metrics are all-time; the activity chart uses Sri Lanka
          calendar dates.
        </p>
        <select
          aria-label="Analytics period"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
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
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <section className="resource-card">
        <h2>Attempts over time</h2>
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
            <h3>No attempts in this period</h3>
            <p>
              Real candidate activity will appear once examinations are taken.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
export function QuestionBank() {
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
      returnToQuestion.current = status === "draft" ? response.data.item._id : null;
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
          aria-label="Search question bank"
          placeholder="Search questions…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Button onClick={() => begin(null)}>
          <Plus size={16} />
          New bank question
        </Button>
      </div>
      <ErrorBox error={save.error} />
      {question ? (
        <div className="content-form builder-form">
          <div className="form-row">
            <label>
              Language
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English</option>
                <option value="si">සිංහල</option>
              </select>
            </label>
            <label>
              Subject tags (comma separated)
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
            si={false}
          />
          <div className="form-actions">
            <Button
              disabled={save.isPending}
              onClick={() => save.mutate("draft")}
            >
              Save to bank
            </Button>
            {edit && (
              <Button
                variant="secondary"
                disabled={save.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      "Archive this bank question? Existing paper snapshots will not change.",
                    )
                  )
                    save.mutate("archived");
                }}
              >
                Archive question
              </Button>
            )}
            <Button variant="secondary" onClick={() => setQuestion(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : query.isPending ? (
        <p role="status">Loading question bank…</p>
      ) : query.isError ? (
        <ErrorBox error={query.error} />
      ) : (
        <>
          <div className="bank-grid">
            {query.data.items.map((item) => (
              <article
                className="resource-card bank-card"
                key={item._id}
                tabIndex={-1}
                ref={(node) => {
                  if (node) cards.current.set(item._id, node);
                  else cards.current.delete(item._id);
                }}
              >
                <span className="eyebrow">
                  {item.question.type.replaceAll("_", " ")} · {item.language} ·{" "}
                  {item.question.marks} marks
                </span>
                <h2>{item.question.text || "Untitled question"}</h2>
                <p>{item.tags.join(" · ")}</p>
                <Button variant="secondary" onClick={() => begin(item)}>
                  Edit / preview
                </Button>
              </article>
            ))}
          </div>
          {!query.data.total && (
            <div className="empty-state">
              <h2>Your reusable question library</h2>
              <p>
                Create questions here, then add independent snapshots to paper
                drafts.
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
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const input = useRef(null);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["media-library", page],
    queryFn: async () =>
      (await api.get("/admin/media", { params: { page } })).data,
  });
  const upload = useMutation({
    mutationFn: (file) => {
      const body = new FormData();
      body.append("image", file);
      return api.post("/admin/media", body, { timeout: 45000 });
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["media-library"] });
      setMessage(
        "Image uploaded. Copy its URL into a cover or question image field.",
      );
    },
  });
  return (
    <>
      <div className="resource-toolbar">
        <p>PNG, JPEG or WebP · up to 5 MB. Existing image URLs remain valid.</p>
        <Button
          disabled={upload.isPending || !query.data?.uploadConfigured}
          onClick={() => input.current.click()}
        >
          <ImagePlus size={17} />
          {upload.isPending ? "Uploading…" : "Upload image"}
        </Button>
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          onChange={(e) => {
            if (e.target.files?.[0]) upload.mutate(e.target.files[0]);
            e.target.value = "";
          }}
        />
      </div>
      {query.data && !query.data.uploadConfigured && (
        <p className="admin-notice">
          Set the three Cloudinary variables in backend/.env to enable uploads.
          You can still use existing HTTPS image URLs.
        </p>
      )}
      <ErrorBox error={upload.error || query.error} />
      {message && (
        <p className="save-success" role="status">
          {message}
        </p>
      )}
      <div className="media-grid">
        {query.data?.items.map((item) => (
          <article className="resource-card" key={item._id}>
            <img
              loading="lazy"
              src={item.url}
              alt="Uploaded examination media"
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
              Copy URL
            </Button>
            <input
              aria-label="Media image URL"
              readOnly
              value={item.url}
              onFocus={(e) => e.target.select()}
            />
          </article>
        ))}
      </div>
      {query.data?.total === 0 && (
        <div className="empty-state">
          <h2>Your media library is empty</h2>
          <p>
            Upload original or authorized examination images when storage is
            configured.
          </p>
        </div>
      )}
      <Pagination page={page} pages={query.data?.pages} setPage={setPage} />
    </>
  );
}
function SettingsForm({ initial }) {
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
        Public text is rendered as plain text, without executable HTML. Leave a
        section blank to use the platform default.
      </p>
      <label>
        Public contact email
        <input
          type="email"
          value={value.contactEmail}
          onChange={(e) => setValue({ ...value, contactEmail: e.target.value })}
        />
      </label>
      {["about", "privacy", "terms"].map((key) => (
        <label key={key}>
          {key[0].toUpperCase() + key.slice(1)} content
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
          Platform settings saved.
        </p>
      )}
      <Button disabled={mutation.isPending}>
        <Settings2 size={16} />
        Save settings
      </Button>
    </form>
  );
}
export function Settings() {
  const query = useQuery({
    queryKey: ["platform-settings"],
    queryFn: async () => (await api.get("/admin/settings")).data,
  });
  return query.isPending ? (
    <p role="status">Loading settings…</p>
  ) : query.isError ? (
    <ErrorBox error={query.error} />
  ) : (
    <SettingsForm initial={query.data} />
  );
}
export function AuditLogs() {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["audit-logs", page],
    queryFn: async () =>
      (await api.get("/admin/audit-logs", { params: { page } })).data,
  });
  return query.isPending ? (
    <p role="status">Loading audit history…</p>
  ) : query.isError ? (
    <ErrorBox error={query.error} />
  ) : (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Administrator</th>
              <th>Action</th>
              <th>Resource</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {query.data.items.map((item) => (
              <tr key={item._id}>
                <td>{item.admin?.name || "Historical administrator"}</td>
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
        <p className="empty-state">No administrative changes recorded yet.</p>
      )}
      <Pagination page={page} pages={query.data.pages} setPage={setPage} />
    </>
  );
}
export function Administrators() {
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
          Account changes revoke existing sessions. Your own access must be
          changed by another Super Admin.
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
          Add administrator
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
              {key}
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
            Role
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="super_admin">Super Admin</option>
              <option value="content_manager">Content Manager</option>
              <option value="question_editor">Question Editor</option>
            </select>
          </label>
          <div className="form-actions">
            <Button disabled={create.isPending}>Create account</Button>
            <Button
              variant="secondary"
              type="button"
              onClick={() => setForm(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Administrator</th>
              <th>Role</th>
              <th>Status</th>
              <th>Access</th>
            </tr>
          </thead>
          <tbody>
            {query.data?.items.map((item) => (
              <tr key={item._id}>
                <td>
                  <strong>{item.name}</strong>
                  <small className="table-subtitle">{item.email}</small>
                </td>
                <td>{item.role.replaceAll("_", " ")}</td>
                <td>{item.active ? "Active" : "Inactive"}</td>
                <td>
                  <Button
                    variant="secondary"
                    disabled={change.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `${item.active ? "Deactivate" : "Reactivate"} ${item.name}?`,
                        )
                      )
                        change.mutate(item);
                    }}
                  >
                    {item.active ? "Deactivate" : "Reactivate"}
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
          <p className="eyebrow">EXAM GURU WORKSPACE</p>
          <h1>{titles[screen][0]}</h1>
          <p>{titles[screen][1]}</p>
        </div>
      </div>
      <Component />
    </section>
  );
}
