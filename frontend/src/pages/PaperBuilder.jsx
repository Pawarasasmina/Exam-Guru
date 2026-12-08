import { useUiText } from "../locales/ui";
import { parseQuestionImport } from "../features/examination/import";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Save,
  Plus,
  Check,
  Upload,
  FileCheck2,
  Settings2,
  ListChecks,
  Eye,
  Download,
} from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
import QuestionEditor, {
  newQuestion,
} from "../components/admin/QuestionEditor";
import "../features/examination/examination.css";
const switchLabels = {
  allowBack: "Return to previous questions",
  allowSkip: "Skip unanswered questions",
  allowJump: "Jump directly to questions",
  allowFlag: "Flag questions for review",
  randomizeQuestions: "Randomize question order",
  randomizeOptions: "Randomize option order",
  negativeMarking: "Deduct negative marks",
  showResults: "Display results after submission",
  allowReview: "Allow answer review",
  showCorrectAnswers: "Disclose correct answers and explanations",
  leaderboard: "Enable consent-based leaderboard",
};
function BuilderEditor({ initial }) {
  const ui = useUiText();
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const client = useQueryClient();
  const [config, setConfig] = useState(initial.config);
  const [questions, setQuestions] = useState(initial.questions);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publication, setPublication] = useState(null);
  const [lastSaved, setLastSaved] = useState("");
  const revision = useRef(initial.revision);
  const inFlight = useRef(false);
  const file = useRef(null);
  const serialized = JSON.stringify({ config, questions });
  const saved = useRef(serialized);
  const [savedSerialized, setSavedSerialized] = useState(serialized);
  const dirty = serialized !== savedSerialized;
  const [bankOpen, setBankOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState("");
  const bankDialog = useRef(null);
  const bank = useQuery({
    queryKey: ["question-bank-picker", bankSearch],
    enabled: bankOpen,
    queryFn: async () =>
      (
        await api.get("/admin/question-bank", {
          params: { search: bankSearch, limit: 50 },
        })
      ).data,
  });
  const save = useCallback(async () => {
    if (inFlight.current)
      throw new Error("A save is already in progress. Please wait.");
    if (saved.current === serialized) return revision.current;
    inFlight.current = true;
    setSaving(true);
    setError("");
    try {
      const { data } = await api.put(
        `/admin/papers/${initial.paper._id}/builder`,
        { revision: revision.current, ...JSON.parse(serialized) },
      );
      revision.current = data.revision;
      saved.current = serialized;
      setSavedSerialized(serialized);
      setLastSaved(new Date().toLocaleTimeString());
      return data.revision;
    } catch (error) {
      const details = error.response?.data?.issues
        ?.map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      setError(details || errorMessage(error));
      throw error;
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }, [serialized, initial.paper._id]);
  useEffect(() => {
    if (!dirty || saving || error) return;
    const timer = setTimeout(() => {
      save().catch(() => {});
    }, 1800);
    return () => clearTimeout(timer);
  }, [dirty, saving, error, save]);
  useEffect(() => {
    const warn = (event) => {
      if (saved.current !== serialized) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [serialized]);
  async function publish() {
    if (
      !window.confirm(
        si
          ? "නව ප්‍රශ්න පත්‍ර අනුවාදයක් ප්‍රකාශ කරන්නද?"
          : "Publish a new immutable version? Candidates will be able to start this examination.",
      )
    )
      return;
    setPublishing(true);
    setError("");
    try {
      const currentRevision = await save();
      const { data } = await api.post(
        `/admin/papers/${initial.paper._id}/publish`,
        { revision: currentRevision },
      );
      revision.current = data.revision;
      setPublication(data);
      client.invalidateQueries({ queryKey: ["admin-content"] });
      client.invalidateQueries({ queryKey: ["published-papers"] });
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setPublishing(false);
    }
  }
  function changeQuestion(index, value) {
    setQuestions((values) => values.map((q, i) => (i === index ? value : q)));
  }
  async function importQuestions(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    try {
      if (selected.size > 1000000)
        throw new Error("Choose a JSON file smaller than 1 MB");
      const data = JSON.parse(await selected.text());
      const items = Array.isArray(data) ? data : data.questions;
      if (!Array.isArray(items) || items.length > 500)
        throw new Error("Provide a questions array with at most 500 entries");
      const imported = parseQuestionImport(items);
      if (
        questions.length &&
        !window.confirm(
          "Replace the questions in this draft with the imported questions? Published versions stay unchanged.",
        )
      )
        return;
      setQuestions(imported);
      setError("");
      setStep(1);
    } catch (error) {
      setError(error.message);
    } finally {
      event.target.value = "";
    }
  }
  function download() {
    const blob = new Blob(
      [JSON.stringify({ questions: [newQuestion()] }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "exam-guru-question-template.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section className="builder">
      <Link
        className="builder-back"
        to="/admin/papers"
        onClick={(e) => {
          if (dirty && !window.confirm(ui("Leave with unsaved changes?")))
            e.preventDefault();
        }}
      >
        {si ? "ප්‍රශ්න පත්‍ර වෙත" : ui("Examination papers")}
      </Link>
      <div className="workspace-heading">
        <div>
          <p className="eyebrow">
            {si ? "ප්‍රශ්න පත්‍ර නිර්මාණය" : ui("PAPER BUILDER")}
          </p>
          <h1>
            {initial.paper.title[i18n.language] || initial.paper.title.en}
          </h1>
          <p>
            {si
              ? "සැකසුම්, ප්‍රශ්න සහ ප්‍රකාශනය එකම අවකාශයක."
              : ui(
                  "Build a thoughtful examination, from its rules to the final question.",
                )}
          </p>
        </div>
        <Button
          disabled={saving || publishing}
          onClick={() => save().catch(() => {})}
        >
          <Save size={16} />
          {saving ? ui("Saving…") : ui("Save draft")}
        </Button>
      </div>
      <div className="builder-steps">
        {[
          { title: "Settings & instructions", icon: Settings2 },
          { title: "Question builder", icon: ListChecks },
          { title: "Preview & publish", icon: Eye },
        ].map(({ title, icon: Icon }, index) => (
          <button
            key={title}
            className={step === index ? "active" : ""}
            onClick={() => setStep(index)}
          >
            <Icon size={19} />
            <span>{title}</span>
          </button>
        ))}
      </div>
      <div className="builder-status">
        <span>
          {questions.length}
          {ui(" questions ·")}{" "}
          {questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0)}
          {ui(" marks · ")}
          {initial.paper.durationMinutes}
          {ui(" minutes")}
        </span>
        <span role="status">
          {saving
            ? ui("Saving…")
            : dirty
              ? ui("Unsaved changes")
              : lastSaved
                ? ui(`Saved at ${lastSaved}`)
                : ui("Draft loaded")}
        </span>
      </div>
      {error && (
        <div className="error-box" role="alert">
          {ui(error)}
        </div>
      )}
      {publication && (
        <div className="save-success">
          <Check size={17} />
          {ui("Version ")}
          {publication.number}
          {ui(" published.")}{" "}
          <Link to={`/papers/${initial.paper._id}`}>
            {ui("View candidate instructions")}
          </Link>
        </div>
      )}
      {step === 0 && (
        <div className="content-form builder-form">
          <h2>{ui("Examination rules")}</h2>
          <p className="field-hint">
            {ui(
              "Paper title, category, language and duration are edited in the paper details screen. Changes here are saved to the draft; existing attempts retain their original version.",
            )}
          </p>
          <label>
            {ui("Question mode")}
            <select
              value={config.mode}
              onChange={(e) => setConfig({ ...config, mode: e.target.value })}
            >
              <option value="mixed">{ui("Mixed question types")}</option>
              <option value="mcq">{ui("MCQ only")}</option>
              <option value="short_answer">
                {ui("Short / numerical answers only")}
              </option>
            </select>
          </label>
          <div className="builder-switches">
            {Object.entries(switchLabels).map(([key, label]) => (
              <label key={key} className="setting-switch">
                <span>{ui(label)}</span>
                <input
                  type="checkbox"
                  checked={config[key]}
                  disabled={key === "allowJump" && !config.allowBack}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      [key]: e.target.checked,
                      ...(key === "allowBack" && !e.target.checked
                        ? { allowJump: false }
                        : {}),
                    })
                  }
                />
              </label>
            ))}
          </div>
          <div className="form-row">
            <label>
              {ui("Pass percentage (empty means no pass/fail)")}
              <input
                type="number"
                min="0"
                max="100"
                value={config.passPercentage ?? ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    passPercentage:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
            </label>
            <label>
              {ui("Maximum attempts per guest (empty means unlimited)")}
              <input
                type="number"
                min="1"
                max="1000"
                value={config.maxAttempts ?? ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    maxAttempts:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
            </label>
            <label>
              {ui("Cooldown between attempts (minutes)")}
              <input
                type="number"
                min="0"
                max="525600"
                value={config.cooldownMinutes}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    cooldownMinutes: Number(e.target.value),
                  })
                }
              />
            </label>
          </div>
          {["en", "si"].map((language) => (
            <label key={language}>
              {ui("Custom instructions · ")}
              {language === "en" ? "English" : "සිංහල"}
              <textarea
                lang={language}
                rows={4}
                value={config.instructions[language]}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    instructions: {
                      ...config.instructions,
                      [language]: e.target.value,
                    },
                  })
                }
              />
            </label>
          ))}
          <Button onClick={() => setStep(1)}>
            {ui("Continue to questions")}
          </Button>
        </div>
      )}
      {step === 1 && (
        <>
          <div className="builder-question-toolbar">
            <Button onClick={() => setQuestions([...questions, newQuestion()])}>
              <Plus size={16} />
              {ui("Add MCQ")}
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                setQuestions([...questions, newQuestion("short_answer")])
              }
            >
              <Plus size={16} />
              {ui("Add short answer")}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setBankOpen(true);
                bankDialog.current.showModal();
              }}
            >
              {ui("Add from question bank")}
            </Button>
            <button className="text-link" onClick={() => file.current.click()}>
              <Upload size={15} />
              {ui("Import JSON")}
            </button>
            <button className="text-link" onClick={download}>
              <Download size={15} />
              {ui("Template")}
            </button>
            <input
              type="file"
              ref={file}
              accept=".json,application/json"
              hidden
              onChange={importQuestions}
            />
          </div>
          <div className="content-form builder-form">
            {!questions.length && (
              <div className="manager-empty">
                <ListChecks size={35} />
                <h2>{ui("Your paper starts with a good question.")}</h2>
                <p>
                  {ui(
                    "Add a question above, or import an original question collection.",
                  )}
                </p>
              </div>
            )}
            {questions.map((q, index) => (
              <QuestionEditor
                key={q.id}
                question={q}
                index={index}
                count={questions.length}
                si={si}
                onChange={(value) => changeQuestion(index, value)}
                onDelete={() => {
                  if (window.confirm(ui("Remove this draft question?")))
                    setQuestions(questions.filter((_, i) => i !== index));
                }}
                onDuplicate={() => {
                  const copy = structuredClone(q);
                  copy.id = crypto.randomUUID();
                  setQuestions([
                    ...questions.slice(0, index + 1),
                    copy,
                    ...questions.slice(index + 1),
                  ]);
                }}
                onMove={(direction) => {
                  const next = [...questions];
                  [next[index], next[index + direction]] = [
                    next[index + direction],
                    next[index],
                  ];
                  setQuestions(next);
                }}
              />
            ))}
          </div>
        </>
      )}
      <dialog
        className="bank-picker-dialog"
        ref={bankDialog}
        aria-label="Choose from question bank"
        onClose={() => setBankOpen(false)}
      >
        <h2>{ui("Add a question snapshot")}</h2>
        <p className="field-hint">
          {ui(
            "Edits to the bank will not change questions already copied into this draft.",
          )}
        </p>
        <input
          aria-label={ui("Search bank questions")}
          placeholder={ui("Find a bank question?")}
          value={bankSearch}
          onChange={(e) => setBankSearch(e.target.value)}
        />
        {bank.isPending ? (
          <p>{ui("Loading?")}</p>
        ) : bank.isError ? (
          <p className="error-box">{errorMessage(bank.error)}</p>
        ) : (
          bank.data.items.map((item) => (
            <article key={item._id} lang={item.language}>
              <p>{item.question.text || ui("Untitled question")}</p>
              <Button
                variant="secondary"
                onClick={() => {
                  setQuestions([
                    ...questions,
                    {
                      ...structuredClone(item.question),
                      id: crypto.randomUUID(),
                    },
                  ]);
                  bankDialog.current.close();
                }}
              >
                {ui("Add to paper")}
              </Button>
            </article>
          ))
        )}
        {bank.data?.total > 50 && (
          <p className="field-hint">
            {ui("Refine the search to find more bank questions.")}
          </p>
        )}
        <Button variant="secondary" onClick={() => bankDialog.current.close()}>
          {ui("Close")}
        </Button>
      </dialog>
      {step === 2 && (
        <div className="builder-preview">
          <div className="publish-panel">
            <FileCheck2 size={31} />
            <div>
              <h2>{ui("Ready for candidates?")}</h2>
              <p>
                {ui(
                  "Publishing validates every question and creates an immutable version. Future edits will never change previous attempts or their results.",
                )}
              </p>
            </div>
            <Button
              disabled={saving || publishing || !questions.length}
              onClick={publish}
            >
              {publishing ? ui("Publishing…") : ui("Publish examination")}
            </Button>
          </div>
          {questions.map((q, index) => (
            <article
              className="preview-question"
              key={q.id}
              lang={initial.paper.language}
            >
              <span className="eyebrow">
                {ui("QUESTION ")}
                {index + 1} · {q.marks}
                {ui(" MARKS")}
              </span>
              <h3>{q.text || ui("Question text is missing")}</h3>
              {q.imageUrl && (
                <img src={q.imageUrl} alt={ui("Question illustration")} />
              )}
              {q.options.map((option) => (
                <div
                  key={option.id}
                  className={`preview-option ${q.correctOptionIds.includes(option.id) ? "correct" : ""}`}
                >
                  {option.text || ui("Option text is missing")}
                  {q.correctOptionIds.includes(option.id) && (
                    <Check size={16} />
                  )}
                </div>
              ))}
              {q.type === "short_answer" && (
                <p>
                  {ui("Accepted:")}{" "}
                  {q.acceptedAnswers.join(" / ") ||
                    ui("No accepted answers configured")}
                </p>
              )}
              {q.type === "numerical" && (
                <p>
                  {ui("Correct value: ")}
                  {q.acceptedValue ?? ui("Missing")} ± {q.tolerance}
                </p>
              )}
              <p>{q.explanation}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
export default function PaperBuilder() {
  const ui = useUiText();
  const { id } = useParams();
  const query = useQuery({
    queryKey: ["paper-builder", id],
    queryFn: async () => (await api.get(`/admin/papers/${id}/builder`)).data,
    refetchOnWindowFocus: false,
  });
  if (query.isPending)
    return <p role="status">{ui("Loading paper builder…")}</p>;
  if (query.isError)
    return (
      <div className="error-box" role="alert">
        {errorMessage(query.error)}
        <Button onClick={() => query.refetch()}>{ui("Retry")}</Button>
      </div>
    );
  return <BuilderEditor key={id} initial={query.data} />;
}
