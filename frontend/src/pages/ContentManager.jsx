import { useUiText } from "../locales/ui";
import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Plus,
  Layers3,
  FolderOpen,
  Files,
  Search,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { useAdminCopy } from "../locales/admin";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
import ImageUpload from "../components/admin/ImageUpload";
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
export default function ContentManager({ kind = "examinations" }) {
  const ui = useUiText();
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const client = useQueryClient();
  const { copy } = useAdminCopy();
  const [params, setParams] = useSearchParams();
  const isPaper = kind === "papers";
  const isType = kind === "examinations";
  const labelKey = isType ? "examTypes" : isPaper ? "papers" : "categories";
  const actionKey = isType
    ? "createType"
    : isPaper
      ? "createPaper"
      : "createCategory";
  const Icon = isType ? Layers3 : isPaper ? Files : FolderOpen;
  const [status, setStatus] = useState("");
  const [parentFilter, setParentFilter] = useState(
    params.get("examination") || "",
  );
  const [saved, setSaved] = useState(false);
  const deleteDialog = useRef(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleted, setDeleted] = useState(false);
  const remove = useMutation({
    mutationFn: () => api.delete(`/admin/categories/${deleteTarget._id}`),
    onSuccess: () => {
      deleteDialog.current.close();
      setDeleted(true);
      setSaved(false);
      if (content.data?.items.length === 1 && page > 1) setPage(page - 1);
      for (const key of [
        "admin-content",
        "admin-library",
        "assignment-category-library",
        "category-assignments",
        "paper-parent-categories",
        "discovery",
      ])
        client.invalidateQueries({ queryKey: [key] });
    },
  });
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(() =>
    isType
      ? empty()
      : {
          title: { en: "", si: "" },
          slug: "",
          description: { en: "", si: "" },
          coverImage: "",
          displayOrder: 0,
          status: "draft",
          ...(isPaper ? { examination: params.get("examination") || "" } : {}),
          ...(isPaper
            ? {
                category: params.get("category") || "",
                language: "en",
                durationMinutes: 60,
                year: null,
              }
            : { icon: "book" }),
        },
  );
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(params.get("create") === "1");
  const [validation, setValidation] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const content = useQuery({
    queryKey: ["admin-content", kind, page, query, status, parentFilter],
    queryFn: async () =>
      (
        await api.get(`/admin/${kind}`, {
          params: {
            page,
            search: query,
            ...(status ? { status } : {}),
            ...(isPaper && parentFilter ? { examination: parentFilter } : {}),
          },
        })
      ).data,
  });
  // The parent selector uses the same paginated API with a title search; it never silently truncates the catalog.
  const [parentSearch, setParentSearch] = useState("");
  const parents = useQuery({
    queryKey: ["parent-exams", parentSearch],
    enabled: isPaper,
    queryFn: async () =>
      (
        await api.get("/admin/examinations", {
          params: { limit: 50, search: parentSearch },
        })
      ).data,
  });
  const [categorySearch, setCategorySearch] = useState("");
  const paperCategories = useQuery({
    queryKey: ["paper-parent-categories", draft.examination, categorySearch],
    enabled: isPaper && formOpen && !!draft.examination,
    queryFn: async () =>
      (
        await api.get("/admin/categories", {
          params: {
            examination: draft.examination,
            search: categorySearch,
            limit: 50,
          },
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
      client.invalidateQueries({ queryKey: ["home-examinations"] });
      client.invalidateQueries({ queryKey: ["examination"] });
      client.invalidateQueries({ queryKey: ["admin-library"] });
      client.invalidateQueries({ queryKey: ["assignment-category-library"] });
      client.invalidateQueries({ queryKey: ["paper-parent-categories"] });
      setFormOpen(false);
      setSaved(true);
      setParams(parentFilter ? { examination: parentFilter } : {}, {
        replace: true,
      });
    },
  });
  function begin(item) {
    save.reset();
    setSaved(false);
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
        ...(!isPaper
          ? { coverImages: item.coverImages || { en: "", si: "" } }
          : {}),
        displayOrder,
        status: isPaper && status === "published" ? "draft" : status,
        ...(kind === "examinations"
          ? {
              shortDescription: item.shortDescription,
              languages: item.languages,
              featured: item.featured,
            }
          : {
              ...(isPaper ? { examination: item.examination } : {}),
              ...(isPaper
                ? {
                    category: item.category,
                    language: item.language,
                    durationMinutes: item.durationMinutes,
                    year: item.year,
                  }
                : { icon: item.icon }),
            }),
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
              ...(isPaper ? { examination: parentFilter } : {}),
              ...(isPaper
                ? {
                    category: "",
                    language: "en",
                    durationMinutes: 60,
                    year: null,
                  }
                : { icon: "book" }),
            },
      );
    setFormOpen(true);
  }
  function close() {
    if (
      window.confirm(
        si ? "සුරැකිය නොහැකි වෙනස්කම් ඉවත දමන්නද?" : "Discard unsaved changes?",
      )
    ) {
      setFormOpen(false);
      setParams(parentFilter ? { examination: parentFilter } : {}, {
        replace: true,
      });
    }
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
                lang={language}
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
                lang={language}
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
    <section className="manager workspace-manager">
      <dialog
        ref={deleteDialog}
        className="delete-category-dialog"
        aria-labelledby="delete-category-title"
        aria-describedby="delete-category-description"
        onCancel={(event) => {
          if (remove.isPending) event.preventDefault();
        }}
        onClose={() => {
          setDeleteTarget(null);
          remove.reset();
        }}
      >
        <div className="delete-category-icon">
          <Trash2 size={25} />
        </div>
        <h2 id="delete-category-title">
          {si ? "කාණ්ඩය මකන්නද?" : "Delete paper category?"}
        </h2>
        <p id="delete-category-description">
          {si
            ? "මෙම කාණ්ඩය සියලු විභාග වර්ගවලින් සහ පොදු එකතුවෙන් ස්ථිරවම ඉවත් කෙරේ. මෙය ආපසු හැරවිය නොහැක."
            : "This permanently removes the category from your shared library and every exam type. This cannot be undone."}
        </p>
        <strong className="delete-category-name">
          {deleteTarget?.title[i18n.language] || deleteTarget?.title.en}
        </strong>
        {remove.isError && (
          <p className="error-box" role="alert">
            {errorMessage(remove.error)}
          </p>
        )}
        <div className="delete-category-actions">
          <Button
            variant="secondary"
            autoFocus
            disabled={remove.isPending}
            onClick={() => deleteDialog.current.close()}
          >
            {si ? "අවලංගු කරන්න" : ui("Cancel")}
          </Button>
          <Button
            className="danger-button"
            disabled={remove.isPending}
            onClick={() => remove.mutate()}
          >
            {si
              ? "ස්ථිරව මකන්න"
              : remove.isPending
                ? "Deleting…"
                : "Delete category"}
          </Button>
        </div>
      </dialog>
      <div className="workspace-heading">
        <div>
          <p className="eyebrow">{copy("management")}</p>
          <h1>{copy(labelKey)}</h1>
          <p>
            {copy(
              isType
                ? "typesIntro"
                : isPaper
                  ? "papersIntro"
                  : "categoriesIntro",
            )}
          </p>
        </div>
        {!formOpen && (
          <Button onClick={() => begin(null)}>
            <Plus size={17} />
            {copy(actionKey)}
          </Button>
        )}
      </div>
      {isPaper && (
        <div className="admin-notice">
          <Files size={21} />
          <p>{copy("draftNotice")}</p>
        </div>
      )}
      {saved && (
        <div className="save-success" role="status">
          <CheckCircle2 size={18} />
          {si ? "වෙනස්කම් සුරකින ලදී." : "Changes saved successfully."}
        </div>
      )}
      {deleted && (
        <p className="save-success" role="status">
          {si ? "කාණ්ඩය මකන ලදී." : "Category deleted."}
        </p>
      )}
      {formOpen ? (
        <form
          className="content-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (imageBusy) return;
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
          {isPaper && (
            <>
              <label>
                {si ? "විභාග වර්ගය සොයන්න" : "Find exam type"}
                <input
                  value={parentSearch}
                  onChange={(e) => setParentSearch(e.target.value)}
                />
              </label>
              <label htmlFor="exam-type-parent">
                {copy("typeStep")}
                <select
                  id="exam-type-parent"
                  aria-label={copy("typeStep")}
                  required
                  disabled={!!editing}
                  value={draft.examination}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      examination: e.target.value,
                      ...(isPaper ? { category: "" } : {}),
                    })
                  }
                >
                  <option value="">{si ? "තෝරන්න" : "Select exam type"}</option>
                  {draft.examination &&
                    !parents.data?.items.some(
                      (i) => i._id === draft.examination,
                    ) && (
                      <option value={draft.examination}>
                        {copy("selectedType")}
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
                  {ui("Refine the parent search to find other examinations.")}
                </p>
              )}
              {parents.data?.total === 0 && !parentSearch && (
                <p className="status-note">
                  {copy("noTypes")}{" "}
                  <Link to="/admin/exam-types?create=1">
                    {copy("createType")}
                  </Link>
                </p>
              )}
            </>
          )}
          {isPaper && (
            <>
              <label>
                {si ? "කාණ්ඩය සොයන්න" : "Find paper category"}
                <input
                  disabled={!draft.examination || !!editing}
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                />
              </label>
              <label htmlFor="paper-category-parent">
                {copy("categoryStep")}
              </label>
              <select
                id="paper-category-parent"
                required
                disabled={
                  !draft.examination ||
                  !!editing ||
                  paperCategories.isPending ||
                  paperCategories.isError
                }
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value })
                }
              >
                <option value="">
                  {si ? "කාණ්ඩයක් තෝරන්න" : "Select paper category"}
                </option>
                {editing &&
                  !paperCategories.data?.items.some(
                    (item) => item._id === draft.category,
                  ) && <option value={draft.category}>{draft.category}</option>}
                {paperCategories.data?.items.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title[i18n.language] || item.title.en}
                  </option>
                ))}
              </select>
              {paperCategories.isError && (
                <p className="error" role="alert">
                  {errorMessage(paperCategories.error)}
                </p>
              )}
              {paperCategories.data?.total > 50 && (
                <p className="status-note">
                  {si
                    ? "තවත් කාණ්ඩ සඳහා සෙවුම සීමා කරන්න."
                    : "Refine your category search to find other categories."}
                </p>
              )}
              {draft.examination && paperCategories.data?.total === 0 && (
                <p className="status-note">
                  <Link
                    to={`/admin/categories?create=1&examination=${draft.examination}`}
                  >
                    {copy("createCategory")}
                  </Link>
                </p>
              )}
            </>
          )}
          {localizedField("title", si ? "මාතෘකාව" : "Title")}
          <label>
            {ui("URL slug")}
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
          {!isPaper && (
            <fieldset>
              <legend>
                {si ? "භාෂාව අනුව කවර රූප" : "Cover images by language"}
              </legend>
              <p className="field-hint">
                {si
                  ? "එක් එක් භාෂාව සඳහා රූපයක් එක් කරන්න. නැති විට පොදු රූපය භාවිත වේ."
                  : "Add an English and a Sinhala image. If one is missing, the shared cover is used, then the other language’s image."}
              </p>
              {["en", "si"].map((language) => (
                <ImageUpload
                  key={language}
                  label={
                    language === "en"
                      ? si
                        ? "ඉංග්‍රීසි කවර රූපය"
                        : "English cover image"
                      : si
                        ? "සිංහල කවර රූපය"
                        : "Sinhala cover image"
                  }
                  cover
                  value={draft.coverImages?.[language] || ""}
                  onBusyChange={setImageBusy}
                  onChange={(url) =>
                    setDraft((current) => ({
                      ...current,
                      coverImages: {
                        en: "",
                        si: "",
                        ...current.coverImages,
                        [language]: url,
                      },
                    }))
                  }
                />
              ))}
            </fieldset>
          )}
          {!isPaper && (
            <p className="field-hint">
              {si
                ? "පහත රූපය භාෂා දෙකටම පොදු විකල්ප රූපයයි."
                : "The cover below is an optional shared fallback for both languages. Existing images are kept here."}
            </p>
          )}
          <ImageUpload
            label={si ? "කවර රූපය" : "Cover image"}
            value={draft.coverImage}
            cover
            onBusyChange={setImageBusy}
            onChange={(coverImage) =>
              setDraft((current) => ({ ...current, coverImage }))
            }
          />
          <div className="form-row">
            <label>
              {si ? "තත්ත්වය" : "Publication status"}
              <select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value })}
              >
                <option value="draft">{ui("Draft")}</option>
                {!isPaper && (
                  <option value="published">{ui("Published")}</option>
                )}
                <option value="archived">{ui("Archived")}</option>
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
          {isPaper && (
            <div className="form-row">
              <label>
                {si ? "භාෂාව" : "Paper language"}
                <select
                  value={draft.language}
                  onChange={(e) =>
                    setDraft({ ...draft, language: e.target.value })
                  }
                >
                  <option value="en">English</option>
                  <option value="si">සිංහල</option>
                </select>
              </label>
              <label>
                {si ? "කාලය (මිනිත්තු)" : "Duration (minutes)"}
                <input
                  required
                  type="number"
                  min="1"
                  max="1440"
                  value={draft.durationMinutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      durationMinutes: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label>
                {si ? "වර්ෂය (අත්‍යවශ්‍ය නොවේ)" : "Year (optional)"}
                <input
                  type="number"
                  min="1900"
                  max="2200"
                  value={draft.year ?? ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      year: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                />
              </label>
            </div>
          )}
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
            <Button disabled={save.isPending || imageBusy}>
              {si ? "සුරකින්න" : "Save changes"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={save.isPending}
              onClick={close}
            >
              {si ? "අවලංගු කරන්න" : ui("Cancel")}
            </Button>
          </div>
        </form>
      ) : (
        <>
          <form
            className="manager-filters"
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search);
              setPage(1);
            }}
          >
            <div className="manager-search">
              <Search size={18} />
              <input
                aria-label={copy("searchContent")}
                placeholder={copy("searchContent")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {isPaper && (
              <select
                aria-label={copy("typeFilter")}
                value={parentFilter}
                onChange={(e) => {
                  setParentFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">{copy("allTypes")}</option>
                {parents.data?.items.map((item) => (
                  <option value={item._id} key={item._id}>
                    {item.title[i18n.language] || item.title.en}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label={copy("stateFilter")}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">{copy("allStates")}</option>
              {["draft", ...(!isPaper ? ["published"] : []), "archived"].map(
                (value) => (
                  <option key={value} value={value}>
                    {copy(value)}
                  </option>
                ),
              )}
            </select>
            <Button>{copy("search")}</Button>
          </form>
          {content.isPending ? (
            <p role="status">{si ? "පූරණය වෙමින්…" : "Loading…"}</p>
          ) : content.isError ? (
            <div>
              <p className="error" role="alert">
                {errorMessage(content.error)}
              </p>
              <Button onClick={() => content.refetch()}>
                {si ? "නැවත උත්සාහ කරන්න" : ui("Retry")}
              </Button>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{si ? "මාතෘකාව" : "Title"}</th>
                      <th>{si ? "තත්ත්වය" : ui("Status")}</th>
                      <th>{si ? "ක්‍රියාව" : ui("Action")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.data.items.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div className="table-title">
                            <span className="table-item-icon">
                              <Icon size={18} />
                            </span>
                            <div>
                              <strong>
                                {item.title[i18n.language] || item.title.en}
                              </strong>
                              <small>{item.slug}</small>
                            </div>
                          </div>
                        </td>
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
                          {kind === "categories" && (
                            <Button
                              variant="secondary"
                              className="category-delete-button"
                              aria-label={`${si ? "මකන්න" : "Delete"} ${item.title[i18n.language] || item.title.en}`}
                              onClick={() => {
                                setDeleteTarget(item);
                                setDeleted(false);
                                remove.reset();
                                deleteDialog.current.showModal();
                              }}
                            >
                              <Trash2 size={15} />
                              {si ? "මකන්න" : "Delete"}
                            </Button>
                          )}
                          {isType && (
                            <Link
                              className="table-related"
                              to={`/admin/categories?examination=${item._id}`}
                            >
                              {copy("categories")}
                            </Link>
                          )}
                          {isPaper && (
                            <Link
                              className="table-related"
                              to={`/admin/papers/${item._id}/build`}
                            >
                              {si ? "ප්‍රශ්න නිර්මාණය" : "Build examination"}
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {content.data.total === 0 && (
                <div className="manager-empty">
                  <span className="library-icon">
                    <Icon size={28} />
                  </span>
                  <h2>{copy("emptyTitle")}</h2>
                  <p>{copy("emptyText")}</p>
                  <Button onClick={() => begin(null)}>
                    <Plus size={17} />
                    {copy(actionKey)}
                  </Button>
                </div>
              )}
              {content.data.pages > 1 && (
                <div className="pagination">
                  <Button
                    disabled={page <= 1}
                    variant="secondary"
                    onClick={() => setPage(page - 1)}
                  >
                    {ui("Previous")}
                  </Button>
                  <span>
                    {page} / {content.data.pages}
                  </span>
                  <Button
                    disabled={page >= content.data.pages}
                    variant="secondary"
                    onClick={() => setPage(page + 1)}
                  >
                    {ui("Next")}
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
