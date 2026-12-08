import { useUiText } from "../../locales/ui";
import { Plus, Trash2, Copy, ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "../ui/Button";
import ImageUpload from "./ImageUpload";
export const newQuestion = (type = "single_mcq") => ({
  id: crypto.randomUUID(),
  type,
  text: "",
  imageUrl: "",
  marks: 1,
  negativeMarks: 0,
  options: type.endsWith("mcq")
    ? [
        { id: crypto.randomUUID(), text: "", imageUrl: "" },
        { id: crypto.randomUUID(), text: "", imageUrl: "" },
      ]
    : [],
  correctOptionIds: [],
  acceptedAnswers: [],
  acceptedValue: null,
  tolerance: 0,
  caseSensitive: false,
  maxLength: 500,
  explanation: "",
});
export default function QuestionEditor({
  question: q,
  index,
  count,
  onChange,
  onDelete,
  onDuplicate,
  onMove,
  si,
}) {
  const ui = useUiText();
  const set = (key, value) => onChange({ ...q, [key]: value });
  return (
    <article
      className="question-editor"
      lang={/[\u0D80-\u0DFF]/u.test(q.text) ? "si" : undefined}
    >
      <header>
        <span className="question-number">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3>
          {si ? "ප්‍රශ්නය" : ui("Question")} {index + 1}
        </h3>
        <div className="question-tools">
          <button
            type="button"
            className="icon-button"
            aria-label={ui("Move question up")}
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            <ChevronUp size={17} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={ui("Move question down")}
            disabled={index === count - 1}
            onClick={() => onMove(1)}
          >
            <ChevronDown size={17} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={ui("Duplicate question")}
            onClick={onDuplicate}
          >
            <Copy size={17} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={ui("Delete question")}
            onClick={onDelete}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </header>
      <div className="form-row">
        <label>
          {si ? "ප්‍රශ්න වර්ගය" : ui("Question type")}
          <select value={q.type} onChange={(e) => set("type", e.target.value)}>
            <option value="single_mcq">{ui("Single-answer MCQ")}</option>
            <option value="multiple_mcq">{ui("Multiple-answer MCQ")}</option>
            <option value="short_answer">{ui("Short answer")}</option>
            <option value="numerical">{ui("Numerical answer")}</option>
          </select>
        </label>
        <label>
          {si ? "ලකුණු" : ui("Marks")}
          <input
            type="number"
            min="0.01"
            max="1000"
            step="0.01"
            value={q.marks}
            onChange={(e) => set("marks", Number(e.target.value))}
          />
        </label>
      </div>
      <label>
        {si ? "ප්‍රශ්න පෙළ" : ui("Question text")}
        <textarea
          rows={3}
          value={q.text}
          maxLength={12000}
          onChange={(e) => set("text", e.target.value)}
        />
      </label>
      <ImageUpload
        label={si ? "ප්‍රශ්න රූපය (විකල්ප)" : "Question image (optional)"}
        value={q.imageUrl}
        onChange={(url) => set("imageUrl", url)}
      />
      {q.type.endsWith("mcq") ? (
        <fieldset>
          <legend>
            {si ? "විකල්ප සහ නිවැරදි පිළිතුරු" : ui("Options and correct answers")}
          </legend>
          <p className="field-hint">
            {q.type === "single_mcq"
              ? ui("Select exactly one correct option.")
              : ui(
                  "Select all correct options. Marking requires the exact set.",
                )}
          </p>
          {q.options.map((option, optionIndex) => (
            <div className="option-editor" key={option.id}>
              <input
                aria-label={ui(`Option ${optionIndex + 1} correct`)}
                type={q.type === "single_mcq" ? "radio" : "checkbox"}
                name={`correct-${q.id}`}
                checked={q.correctOptionIds.includes(option.id)}
                onChange={(e) =>
                  set(
                    "correctOptionIds",
                    q.type === "single_mcq"
                      ? [option.id]
                      : e.target.checked
                        ? [...q.correctOptionIds, option.id]
                        : q.correctOptionIds.filter((id) => id !== option.id),
                  )
                }
              />
              <div>
                <input
                  aria-label={ui(`Option ${optionIndex + 1} text`)}
                  placeholder={ui(`Option ${optionIndex + 1}`)}
                  value={option.text}
                  maxLength={2000}
                  onChange={(e) =>
                    set(
                      "options",
                      q.options.map((o) =>
                        o.id === option.id ? { ...o, text: e.target.value } : o,
                      ),
                    )
                  }
                />
                <ImageUpload
                  label={
                    si
                      ? `විකල්ප ${optionIndex + 1} රූපය`
                      : `Option ${optionIndex + 1} image`
                  }
                  value={option.imageUrl}
                  onChange={(url) =>
                    set(
                      "options",
                      q.options.map((o) =>
                        o.id === option.id ? { ...o, imageUrl: url } : o,
                      ),
                    )
                  }
                />
              </div>
              <button
                className="icon-button"
                aria-label={ui(`Remove option ${optionIndex + 1}`)}
                onClick={() =>
                  onChange({
                    ...q,
                    options: q.options.filter((o) => o.id !== option.id),
                    correctOptionIds: q.correctOptionIds.filter(
                      (id) => id !== option.id,
                    ),
                  })
                }
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <Button
            variant="secondary"
            disabled={q.options.length >= 20}
            onClick={() =>
              set("options", [
                ...q.options,
                { id: crypto.randomUUID(), text: "", imageUrl: "" },
              ])
            }
          >
            <Plus size={15} />
            {ui("Add option")}
          </Button>
        </fieldset>
      ) : q.type === "short_answer" ? (
        <fieldset>
          <legend>{si ? "පිළිගත් පිළිතුරු" : ui("Accepted answers")}</legend>
          <label>
            {ui("One accepted answer per line")}
            <textarea
              rows={4}
              value={q.acceptedAnswers.join("\n")}
              onChange={(e) =>
                set("acceptedAnswers", e.target.value.split("\n"))
              }
            />
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={q.caseSensitive}
              onChange={(e) => set("caseSensitive", e.target.checked)}
            />
            {ui("Case-sensitive matching")}
          </label>
          <p className="field-hint">
            {ui(
              "Whitespace and Unicode are normalized. Spelling alternatives must be listed explicitly.",
            )}
          </p>
        </fieldset>
      ) : (
        <div className="form-row">
          <label>
            {ui("Correct numerical value")}
            <input
              type="number"
              step="any"
              value={q.acceptedValue ?? ""}
              onChange={(e) =>
                set(
                  "acceptedValue",
                  e.target.value === "" ? null : Number(e.target.value),
                )
              }
            />
          </label>
          <label>
            {ui("Tolerance")}
            <input
              type="number"
              min="0"
              step="any"
              value={q.tolerance}
              onChange={(e) => set("tolerance", Number(e.target.value))}
            />
          </label>
        </div>
      )}
      <div className="form-row">
        <label>
          {ui("Negative marks for an incorrect answer")}
          <input
            type="number"
            min="0"
            max="1000"
            step="0.01"
            value={q.negativeMarks}
            onChange={(e) => set("negativeMarks", Number(e.target.value))}
          />
        </label>
        {!q.type.endsWith("mcq") && (
          <label>
            {ui("Maximum answer length")}
            <input
              type="number"
              min="1"
              max="2000"
              value={q.maxLength}
              onChange={(e) => set("maxLength", Number(e.target.value))}
            />
          </label>
        )}
      </div>
      <label>
        {si
          ? "පැහැදිලි කිරීම"
          : ui("Explanation (shown only when disclosure is enabled)")}
        <textarea
          rows={2}
          value={q.explanation}
          onChange={(e) => set("explanation", e.target.value)}
        />
      </label>
    </article>
  );
}
