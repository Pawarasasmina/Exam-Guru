import { useUiText } from "../locales/ui";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Layers3, FolderOpen, Files, Plus, BookOpen } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { useAdminCopy } from "../locales/admin";
import { Button } from "../components/ui/Button";
const sections = [
  {
    kind: "examinations",
    route: "exam-types",
    label: "examTypes",
    help: "typesHelp",
    action: "createType",
    icon: Layers3,
  },
  {
    kind: "categories",
    route: "categories",
    label: "categories",
    help: "categoriesHelp",
    action: "createCategory",
    icon: FolderOpen,
  },
  {
    kind: "papers",
    route: "papers",
    label: "papers",
    help: "papersHelp",
    action: "createPaper",
    icon: Files,
  },
];
export default function AdminDashboard({ canManage }) {
  const ui = useUiText();
  const { copy } = useAdminCopy();
  const library = useQuery({
    queryKey: ["admin-library"],
    enabled: canManage,
    queryFn: async () => {
      const totals = await Promise.all(
        sections.map(async (section) => {
          const { data } = await api.get(`/admin/${section.kind}`, {
            params: { limit: 1 },
          });
          return [section.kind, data.total];
        }),
      );
      return Object.fromEntries(totals);
    },
  });
  return (
    <>
      <div className="workspace-heading">
        <div>
          <p className="eyebrow">EXAM GURU / {copy("workspace")}</p>
          <h1>{copy("dashboard")}</h1>
          <p>{copy("dashboardIntro")}</p>
        </div>
        {canManage && (
          <Link className="button" to="/admin/exam-types?create=1">
            <Plus size={17} />
            {copy("createType")}
          </Link>
        )}
      </div>
      {!canManage ? (
        <div className="admin-notice">
          <BookOpen size={24} />
          <p>{copy("editorIntro")}</p>
        </div>
      ) : (
        <>
          <div className="dashboard-section-title">
            <h2>{copy("library")}</h2>
            <p>{copy("libraryIntro")}</p>
          </div>
          {library.isError && (
            <div className="error-box" role="alert">
              {errorMessage(library.error)}{" "}
              <Button variant="secondary" onClick={() => library.refetch()}>
                {copy("search") === "Search" ? ui("Retry") : "නැවත උත්සාහ කරන්න"}
              </Button>
            </div>
          )}
          <div className="library-cards">
            {sections.map(
              ({ kind, route, label, help, action, icon: Icon }) => (
                <article className="library-card" key={kind}>
                  <div className="library-card-top">
                    <span className={`library-icon ${kind}`}>
                      <Icon size={23} />
                    </span>
                    <span
                      className="library-total"
                      aria-label={ui(`${copy(label)} total`)}
                    >
                      {library.isPending
                        ? "…"
                        : library.isError
                          ? "—"
                          : library.data[kind]}
                    </span>
                  </div>
                  <h2>
                    <Link to={`/admin/${route}`}>{copy(label)}</Link>
                  </h2>
                  <p>{copy(help)}</p>
                  <Link
                    className="library-action"
                    to={`/admin/${route}?create=1`}
                  >
                    <Plus size={16} />
                    {copy(action)}
                  </Link>
                </article>
              ),
            )}
          </div>
        </>
      )}
      <section className="hierarchy-panel">
        <div>
          <p className="eyebrow">EXAM GURU</p>
          <h2>{copy("hierarchy")}</h2>
        </div>
        <div className="hierarchy-steps">
          {[
            { icon: Layers3, label: "typeStep", example: "typeExample" },
            {
              icon: FolderOpen,
              label: "categoryStep",
              example: "categoryExample",
            },
            { icon: Files, label: "paperStep", example: "paperExample" },
          ].map(({ icon: Icon, label, example }) => (
            <div key={label}>
              <span className="hierarchy-icon">
                <Icon size={20} />
              </span>
              <div>
                <small>{copy(label)}</small>
                <strong>{copy(example)}</strong>
              </div>
            </div>
          ))}
        </div>
        <p className="hierarchy-caption">{copy("typesIntro")}</p>
      </section>
      <div className="admin-notice">
        <Files size={22} />
        <p>{copy("draftNotice")}</p>
      </div>
    </>
  );
}
