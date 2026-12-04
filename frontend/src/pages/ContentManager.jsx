import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
const empty = () => ({
  title: { en: "", si: "" },
  slug: "",
  shortDescription: { en: "", si: "" },
  description: { en: "", si: "" },
  coverImage: "",
  languages: ["en"],
  featured: false,
  displayOrder: 0,
  status: "draft",
});
export default function ContentManager() {
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const client = useQueryClient();
  const [kind, setKind] = useState("examinations");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(empty);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [validation, setValidation] = useState("");
  const content = useQuery({
    queryKey: ["admin-content", kind, page, query],
    queryFn: async () =>
      (await api.get(`/admin/${kind}`, { params: { page, search: query } }))
        .data,
  });
  // The parent selector uses the same paginated API with a title search; it never silently truncates the catalog.
  const [parentSearch, setParentSearch] = useState("");
  const parents = useQuery({
    queryKey: ["parent-exams", parentSearch],
    enabled: kind === "categories",
    queryFn: async () =>
      (
        await api.get("/admin/examinations", {
          params: { limit: 50, search: parentSearch },
        })
      ).data,
  });
  const save = useMutation({
    mutationFn: () =>
      editing
        ? api.put(`/admin/${kind}/${editing}`, draft)
        : api.post(`/admin/${kind}`, draft),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-content"] });
      client.invalidateQueries({ queryKey: ["parent-exams"] });
      client.invalidateQueries({ queryKey: ["discovery"] });
      setFormOpen(false);
    },
  });
  function begin(item) {
    save.reset();
    setValidation("");
    setEditing(item?._id || null);
    if (item) {
      const { title, slug, description, coverImage, displayOrder, status } =
        item;
      setDraft({
        title,
        slug,
        description,
        coverImage,
        displayOrder,
        status,
        ...(kind === "examinations"
          ? {
              shortDescription: item.shortDescription,
              languages: item.languages,
              featured: item.featured,
            }
          : { examination: item.examination, icon: item.icon }),
      });
    } else
      setDraft(
        kind === "examinations"
          ? empty()
          : {
              title: { en: "", si: "" },
              slug: "",
              description: { en: "", si: "" },
              coverImage: "",
              displayOrder: 0,
              status: "draft",
              examination: "",
              icon: "book",
            },
      );
    setFormOpen(true);
  }
  function close() {
    if (
      window.confirm(
        si ? "සුරැකිය නොහැකි වෙනස්කම් ඉවත දමන්නද?" : "Discard unsaved changes?",
      )
    )
      setFormOpen(false);
  }
  function localizedField(key, label) {
    return (
      <fieldset>
        <legend>{label}</legend>
        {["en", "si"].map((language) => (
          <label key={language}>
            {language === "en" ? "English" : "සිංහල"}
            {key === "title" ? (
              <input
                required={language === "en"}
                maxLength={180}
                value={draft[key][language]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    [key]: { ...draft[key], [language]: e.target.value },
                  })
                }
              />
            ) : (
              <textarea
                required={language === "en"}
                rows={3}
                maxLength={key === "shortDescription" ? 500 : 10000}
                value={draft[key][language]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    [key]: { ...draft[key], [language]: e.target.value },
                  })
                }
              />
            )}
          </label>
        ))}
      </fieldset>
    );
  }
  return (
    <section className="manager">
      <div className="manager-heading">
        <h2>{si ? "අන්තර්ගත කළමනාකරණය" : "Content management"}</h2>
        {!formOpen && (
          <Button onClick={() => begin(null)}>
            {si
              ? "නව අන්තර්ගතය"
              : `Create ${kind === "examinations" ? "examination" : "category"}`}
          </Button>
        )}
      </div>
      <div className="tabs" role="group" aria-label="Content type">
        {["examinations", "categories"].map((value) => (
          <button
            key={value}
            aria-pressed={kind === value}
            disabled={formOpen}
            onClick={() => {
              setKind(value);
              setPage(1);
            }}
          >
            {value === "examinations"
              ? si
                ? "විභාග"
                : "Examinations"
              : si
                ? "කාණ්ඩ"
                : "Categories"}
          </button>
        ))}
      </div>
      {formOpen ? (
        <form
          className="content-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.title.en.trim()) {
              setValidation("English title is required");
              return;
            }
            save.mutate();
          }}
        >
          <h3>
            {editing
              ? si
                ? "සංස්කරණය"
                : "Edit content"
              : si
                ? "නව අන්තර්ගතය"
                : "New content"}
          </h3>
          {kind === "categories" && (
            <>
              <label>
                {si ? "මව් විභාගය සොයන්න" : "Find parent examination"}
                <input
                  value={parentSearch}
                  onChange={(e) => setParentSearch(e.target.value)}
                />
              </label>
              <label>
                {si ? "විභාගය" : "Examination"}
                <select
                  required
                  disabled={!!editing}
                  value={draft.examination}
                  onChange={(e) =>
                    setDraft({ ...draft, examination: e.target.value })
                  }
                >
                  <option value="">
                    {si ? "තෝරන්න" : "Select examination"}
                  </option>
                  {editing &&
                    !parents.data?.items.some(
                      (i) => i._id === draft.examination,
                    ) && (
                      <option value={draft.examination}>
                        {draft.examination}
                      </option>
                    )}
                  {parents.data?.items.map((exam) => (
                    <option key={exam._id} value={exam._id}>
                      {exam.title[i18n.language] || exam.title.en}
                    </option>
                  ))}
                </select>
              </label>
              {parents.isError && (
                <p className="error" role="alert">
                  {errorMessage(parents.error)}
                </p>
              )}
              {parents.data?.total > 50 && (
                <p className="status-note">
                  Refine the parent search to find other examinations.
                </p>
              )}
            </>
          )}
          {localizedField("title", si ? "මාතෘකාව" : "Title")}
          <label>
            URL slug
            <input
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              minLength={2}
              maxLength={120}
              value={draft.slug}
              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
            />
          </label>
          {kind === "examinations" &&
            localizedField(
              "shortDescription",
              si ? "කෙටි විස්තරය" : "Short description",
            )}
          {localizedField("description", si ? "විස්තරය" : "Description")}
          <label>
            {si ? "කවර රූපයේ HTTPS ලිපිනය" : "Cover image HTTPS URL"}
            <input
              type="url"
              value={draft.coverImage}
              onChange={(e) =>
                setDraft({ ...draft, coverImage: e.target.value })
              }
            />
          </label>
          <div className="form-row">
            <label>
              {si ? "තත්ත්වය" : "Publication status"}
              <select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value })}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <label>
              {si ? "දර්ශන අනුපිළිවෙළ" : "Display order"}
              <input
                type="number"
                min="0"
                max="100000"
                value={draft.displayOrder}
                onChange={(e) =>
                  setDraft({ ...draft, displayOrder: Number(e.target.value) })
                }
              />
            </label>
          </div>
          {kind === "examinations" && (
            <>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) =>
                    setDraft({ ...draft, featured: e.target.checked })
                  }
                />
                {si ? "විශේෂාංගගත" : "Featured examination"}
              </label>
              <fieldset>
                <legend>{si ? "භාෂා" : "Available languages"}</legend>
                {["en", "si"].map((lng) => (
                  <label className="checkbox-label" key={lng}>
                    <input
                      type="checkbox"
                      checked={draft.languages.includes(lng)}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          languages: e.target.checked
                            ? [...draft.languages, lng]
                            : draft.languages.filter((v) => v !== lng),
                        })
                      }
                    />
                    {lng === "en" ? "English" : "සිංහල"}
                  </label>
                ))}
              </fieldset>
            </>
          )}
          {(save.isError || validation) && (
            <div className="error-box" role="alert">
              {validation || errorMessage(save.error)}
              {save.error?.response?.data?.issues?.map((issue, i) => (
                <p className="error" key={i}>
                  {issue.path.join(".")}: {issue.message}
                </p>
              ))}
            </div>
          )}
          <div className="form-actions">
            <Button disabled={save.isPending}>
              {si ? "සුරකින්න" : "Save changes"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={save.isPending}
              onClick={close}
            >
              {si ? "අවලංගු කරන්න" : "Cancel"}
            </Button>
          </div>
        </form>
      ) : (
        <>
          <form
            className="search-form"
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search);
              setPage(1);
            }}
          >
            <input
              aria-label={si ? "අන්තර්ගතය සොයන්න" : "Search content"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button>{si ? "සොයන්න" : "Search"}</Button>
          </form>
          {content.isPending ? (
            <p role="status">{si ? "පූරණය වෙමින්…" : "Loading…"}</p>
          ) : content.isError ? (
            <div>
              <p className="error" role="alert">
                {errorMessage(content.error)}
              </p>
              <Button onClick={() => content.refetch()}>
                {si ? "නැවත උත්සාහ කරන්න" : "Retry"}
              </Button>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{si ? "මාතෘකාව" : "Title"}</th>
                      <th>{si ? "තත්ත්වය" : "Status"}</th>
                      <th>{si ? "ක්‍රියාව" : "Action"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.data.items.map((item) => (
                      <tr key={item._id}>
                        <td>{item.title[i18n.language] || item.title.en}</td>
                        <td>
                          <span className={`status-tag ${item.status}`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <Button
                            variant="secondary"
                            onClick={() => begin(item)}
                          >
                            {si ? "සංස්කරණය" : "Edit"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {content.data.total === 0 && (
                <p className="empty-state">
                  {si
                    ? "තවමත් අන්තර්ගතයක් නොමැත."
                    : "No content yet. Create your first item."}
                </p>
              )}
              {content.data.pages > 1 && (
                <div className="pagination">
                  <Button
                    disabled={page <= 1}
                    variant="secondary"
                    onClick={() => setPage(page - 1)}
                  >
                    Previous
                  </Button>
                  <span>
                    {page} / {content.data.pages}
                  </span>
                  <Button
                    disabled={page >= content.data.pages}
                    variant="secondary"
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
