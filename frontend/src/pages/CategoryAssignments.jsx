import { useUiText } from "../locales/ui";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { FolderCheck, Save, Search, Check, Layers3 } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
async function loadAll(path, params = {}) {
  const first = (
    await api.get(path, { params: { ...params, limit: 50, page: 1 } })
  ).data;
  const items = [...first.items];
  // Sequential requests avoid spiking the API limiter on larger catalogs.
  for (let page = 2; page <= first.pages; page++)
    items.push(
      ...(await api.get(path, { params: { ...params, limit: 50, page } })).data
        .items,
    );
  return items;
}
function Selection({ exam, categories, onDirty }) {
  const ui = useUiText();
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const client = useQueryClient();
  const [selection, setSelection] = useState(null);
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(false);
  const assignment = useQuery({
    queryKey: ["category-assignments", exam._id],
    queryFn: async () =>
      (await api.get(`/admin/examinations/${exam._id}/category-assignments`))
        .data,
  });
  const selected = selection?.ids || assignment.data?.categoryIds || [];
  const save = useMutation({
    mutationFn: () =>
      api.put(`/admin/examinations/${exam._id}/category-assignments`, {
        categoryIds: selected,
        revision: selection?.revision ?? assignment.data.revision,
      }),
    onSuccess: ({ data }) => {
      client.setQueryData(["category-assignments", exam._id], data);
      setSelection(null);
      onDirty(false);
      setSaved(true);
      for (const key of [
        "admin-content",
        "discovery",
        "paper-parent-categories",
      ])
        client.invalidateQueries({ queryKey: [key] });
    },
  });
  const toggle = (id) => {
    setSaved(false);
    onDirty(true);
    save.reset();
    setSelection({
      revision: selection?.revision ?? assignment.data.revision,
      ids: selected.includes(id)
        ? selected.filter((value) => value !== id)
        : [...selected, id],
    });
  };
  const visible = categories.filter((item) =>
    `${item.title.en} ${item.title.si}`
      .toLocaleLowerCase()
      .includes(search.toLocaleLowerCase()),
  );
  return (
    <div className="assignment-selection">
      <div className="assignment-selection-heading">
        <div>
          <h3>{exam.title[i18n.language] || exam.title.en}</h3>
          <p>
            {si
              ? "මෙම විභාගයට අදාළ කාණ්ඩ තෝරන්න."
              : "Select the categories available for this exam type."}
          </p>
        </div>
        <span className="assignment-count">
          {selected.length} {si ? "තෝරා ඇත" : "selected"}
        </span>
      </div>
      {assignment.isPending ? (
        <p role="status">{si ? "පූරණය වෙමින්…" : "Loading assignments…"}</p>
      ) : assignment.isError ? (
        <div className="error-box" role="alert">
          {errorMessage(assignment.error)}
          <Button variant="secondary" onClick={() => assignment.refetch()}>
            {si ? "නැවත උත්සාහ කරන්න" : ui("Retry")}
          </Button>
        </div>
      ) : (
        <>
          <label className="assignment-search">
            <Search size={17} />
            <input
              aria-label={si ? "කාණ්ඩ සොයන්න" : "Search category choices"}
              placeholder={si ? "කාණ්ඩ සොයන්න…" : "Find a category…"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <div className="assignment-choices">
            {visible.map((item) => (
              <label
                className={`assignment-choice ${selected.includes(item._id) ? "chosen" : ""}`}
                key={item._id}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(item._id)}
                  disabled={save.isPending}
                  onChange={() => toggle(item._id)}
                />
                <div>
                  <strong>{item.title[i18n.language] || item.title.en}</strong>
                  <small>
                    {item.description[i18n.language] || item.description.en}
                  </small>
                </div>
                <span className={`status-tag ${item.status}`}>
                  {item.status}
                </span>
              </label>
            ))}
          </div>
          {!visible.length && (
            <p className="status-note">
              {si
                ? "ගැළපෙන කාණ්ඩ නැත. ඉහත කොටසෙන් කාණ්ඩයක් සාදන්න."
                : "No matching categories. Add a category in the library above."}
            </p>
          )}
          {save.isError && (
            <div className="error-box" role="alert">
              {errorMessage(save.error)}
              {save.error.response?.status === 409 && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setSelection(null);
                    onDirty(false);
                    save.reset();
                    assignment.refetch();
                  }}
                >
                  {si ? "නැවත පූරණය කරන්න" : "Reload saved assignments"}
                </Button>
              )}
            </div>
          )}
          <div className="assignment-save">
            <p>
              {si
                ? "දැනට ප්‍රශ්න පත්‍ර ඇති කාණ්ඩ ඉවත් කළ නොහැක."
                : "Categories containing existing papers must remain assigned."}
            </p>
            <Button
              disabled={!selection || save.isPending || assignment.isFetching}
              onClick={() => save.mutate()}
            >
              <Save size={16} />
              {si ? "තේරීම සුරකින්න" : "Save assignments"}
            </Button>
          </div>
          {saved && (
            <p className="save-success" role="status">
              <Check size={16} />
              {si ? "කාණ්ඩ තේරීම සුරකින ලදී." : "Category assignments saved."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
export default function CategoryAssignments() {
  const ui = useUiText();
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const [params] = useSearchParams();
  const [selected, setSelected] = useState(params.get("examination"));
  const [search, setSearch] = useState("");
  const [dirty, setDirty] = useState(false);
  const exams = useQuery({
    queryKey: ["assignment-exam-library"],
    queryFn: () => loadAll("/admin/examinations"),
  });
  const categories = useQuery({
    queryKey: ["assignment-category-library"],
    queryFn: () => loadAll("/admin/categories"),
  });
  const selectedExam =
    exams.data?.find((exam) => exam._id === selected) || exams.data?.[0];
  return (
    <section className="assignment-panel">
      <div className="assignment-title">
        <span className="library-icon categories">
          <FolderCheck size={23} />
        </span>
        <div>
          <h2>
            {si
              ? "විභාග වර්ග සඳහා කාණ්ඩ තෝරන්න"
              : "Assign categories to exam types"}
          </h2>
          <p>
            {si
              ? "එකම කාණ්ඩය විභාග වර්ග කිහිපයක භාවිත කළ හැක."
              : "Choose an exam type, then select any categories from your shared library."}
          </p>
        </div>
      </div>
      {exams.isError || categories.isError ? (
        <div className="error-box" role="alert">
          {errorMessage(exams.error || categories.error)}
          <Button
            onClick={() => {
              exams.refetch();
              categories.refetch();
            }}
          >
            {si ? "නැවත උත්සාහ කරන්න" : ui("Retry")}
          </Button>
        </div>
      ) : exams.isPending || categories.isPending ? (
        <p role="status">{si ? "පූරණය වෙමින්…" : "Loading library…"}</p>
      ) : !exams.data.length ? (
        <p className="empty-state">
          {si
            ? "පළමුව විභාග වර්ගයක් සාදන්න."
            : "Create an exam type first, then assign its categories here."}
        </p>
      ) : (
        <div className="assignment-layout">
          <div className="assignment-exams">
            <label className="assignment-search">
              <Search size={16} />
              <input
                aria-label={
                  si ? "විභාග වර්ග සොයන්න" : "Search exam types for assignments"
                }
                placeholder={si ? "විභාග වර්ග සොයන්න…" : "Find exam type…"}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            {exams.data
              .filter((exam) =>
                `${exam.title.en} ${exam.title.si}`
                  .toLocaleLowerCase()
                  .includes(search.toLocaleLowerCase()),
              )
              .map((exam) => (
                <button
                  className={selectedExam?._id === exam._id ? "active" : ""}
                  aria-pressed={selectedExam?._id === exam._id}
                  key={exam._id}
                  onClick={() => {
                    if (selectedExam?._id === exam._id) return;
                    if (
                      !dirty ||
                      window.confirm(
                        si
                          ? "සුරැකී නැති වෙනස්කම් ඉවත දමන්නද?"
                          : "Discard unsaved category selections?",
                      )
                    ) {
                      setDirty(false);
                      setSelected(exam._id);
                    }
                  }}
                >
                  <Layers3 size={18} />
                  <span>{exam.title[i18n.language] || exam.title.en}</span>
                </button>
              ))}
          </div>
          <Selection
            onDirty={setDirty}
            key={selectedExam._id}
            exam={selectedExam}
            categories={categories.data}
          />
        </div>
      )}
    </section>
  );
}
