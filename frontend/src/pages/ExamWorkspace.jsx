import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Clock3,
  Flag,
  Check,
  LockKeyhole,
  ListChecks,
  Trophy,
  Share2,
  RefreshCw,
} from "lucide-react";
import { Brand, Language } from "./Public";
import { Button } from "../components/ui/Button";
import { api, errorMessage } from "../services/api";
import { useAttempt } from "../features/examination/useAttempt";
import "../features/examination/examination.css";
const hasAnswer = (value) =>
  Array.isArray(value)
    ? value.length > 0
    : typeof value === "string" && !!value.trim();
export const clockText = (seconds) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${Math.max(0, seconds % 60)
    .toString()
    .padStart(2, "0")}`;
function Review({ id }) {
  const [filter, setFilter] = useState("all");
  const query = useQuery({
    queryKey: ["answer-review", id],
    queryFn: async () => (await api.get(`/attempts/${id}/review`)).data,
  });
  if (query.isPending) return <p role="status">Loading your answers…</p>;
  if (query.isError)
    return (
      <p role="alert" className="error-box">
        {errorMessage(query.error)}
      </p>
    );
  return (
    <section className="answer-review">
      <div className="review-heading">
        <h2>Your answer review</h2>
        <select
          aria-label="Filter answer review"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All questions</option>
          {["correct", "incorrect", "unanswered"].map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </div>
      {query.data.review
        .filter((item) => filter === "all" || item.status === filter)
        .map((item, index) => (
          <article className={`review-card ${item.status}`} key={item.id}>
            <header>
              <span>Question {query.data.order.indexOf(item.id) + 1}</span>
              <span className={`status-tag ${item.status}`}>
                {item.status} · {item.awarded}/{item.marks}
              </span>
            </header>
            <h3>{item.text}</h3>
            {item.imageUrl && (
              <img src={item.imageUrl} alt="Question illustration" />
            )}
            <div className="review-answer">
              <b>Your answer</b>
              <p>
                {Array.isArray(item.answer)
                  ? item.answer
                      .map(
                        (id) =>
                          item.options.find((option) => option.id === id)
                            ?.text || "Image option",
                      )
                      .join(", ") || "No answer"
                  : item.answer || "No answer"}
              </p>
            </div>
            {item.correctOptionIds && (
              <div className="review-correct">
                <b>Accepted answer</b>
                <p>
                  {item.type.endsWith("mcq")
                    ? item.correctOptionIds
                        .map(
                          (id) =>
                            item.options.find((option) => option.id === id)
                              ?.text || "Image option",
                        )
                        .join(", ")
                    : item.type === "numerical"
                      ? `${item.acceptedValue} ± ${item.tolerance}`
                      : item.acceptedAnswers.join(" / ")}
                </p>
                {item.explanation && (
                  <div>
                    <b>Explanation / Reasoning</b>
                    <p style={{ whiteSpace: "pre-line" }}>{item.explanation}</p>
                  </div>
                )}
              </div>
            )}
            <span className="sr-only">Review item {index + 1}</span>
          </article>
        ))}
    </section>
  );
}
function Result({ attempt }) {
  const { i18n } = useTranslation();
  const local = (value) => value?.[i18n.language] || value?.en;
  const [review, setReview] = useState(false);
  const [shared, setShared] = useState("");
  const r = attempt.result;
  async function share() {
    const text = `${attempt.nickname} scored ${r.finalMarks}/${r.maximumMarks} (${r.percentage}%) on ${local(attempt.title)} — Exam Guru.`;
    try {
      if (navigator.share)
        await navigator.share({ title: "My Exam Guru result", text });
      else {
        await navigator.clipboard.writeText(text);
        setShared("Result copied. Your private attempt link was not included.");
      }
    } catch (error) {
      if (error.name !== "AbortError")
        setShared("Sharing is unavailable in this browser.");
    }
  }
  return (
    <main className="container result-page">
      <div className="result-heading">
        <span className="result-icon">
          <Trophy size={30} />
        </span>
        <p className="eyebrow">PRACTICE COMPLETE</p>
        <h1>
          {i18n.language === "si"
            ? "ඔබේ ප්‍රතිඵල"
            : "Every practice is progress."}
        </h1>
        <p>
          {attempt.nickname} · {local(attempt.title)}
        </p>
      </div>
      {r ? (
        <>
          <section className="result-summary">
            <div
              className="score-ring"
              style={{ "--score": `${Math.min(100, r.percentage)}%` }}
            >
              <div>
                <strong>{r.percentage}%</strong>
                <span>
                  {r.finalMarks} / {r.maximumMarks} marks
                </span>
              </div>
            </div>
            <div className="score-details">
              <h2>
                {r.passed === null
                  ? "Your performance"
                  : r.passed
                    ? "Pass threshold achieved"
                    : "Keep building your confidence"}
              </h2>
              <p>
                {r.passed === null
                  ? "Use your feedback to guide your next practice."
                  : `This paper uses a ${attempt.config.passPercentage}% pass threshold.`}
              </p>
              <div className="result-metrics">
                <div>
                  <strong>{r.correct}</strong>
                  <span>Correct</span>
                </div>
                <div>
                  <strong>{r.incorrect}</strong>
                  <span>Incorrect</span>
                </div>
                <div>
                  <strong>{r.unanswered}</strong>
                  <span>Unanswered</span>
                </div>
                <div>
                  <strong>{r.accuracy}%</strong>
                  <span>Accuracy</span>
                </div>
                <div>
                  <strong>
                    {clockText(attempt.completionDurationSeconds)}
                  </strong>
                  <span>Time used</span>
                </div>
                <div>
                  <strong>{r.negativeMarks}</strong>
                  <span>Marks deducted</span>
                </div>
              </div>
            </div>
          </section>
          <div className="result-actions">
            {attempt.config.allowReview && (
              <Button onClick={() => setReview(!review)}>
                <ListChecks size={17} />
                {review ? "Hide review" : "Review answers"}
              </Button>
            )}
            {attempt.config.leaderboard && (
              <Link
                className="button secondary"
                to={`/leaderboards/${attempt.paper}?version=${attempt.version}`}
              >
                <Trophy size={17} />
                View leaderboard
              </Link>
            )}
            <Button variant="secondary" onClick={share}>
              <Share2 size={17} />
              Share result
            </Button>
            <Link
              className="button secondary"
              aria-disabled={attempt.attemptsRemaining === 0}
              onClick={(event) => {
                if (attempt.attemptsRemaining === 0) event.preventDefault();
              }}
              to={`/papers/${attempt.paper}`}
            >
              <RefreshCw size={16} />
              {attempt.attemptsRemaining === 0
                ? "Attempt limit reached"
                : "Retry examination"}
            </Link>
            <Link className="text-link" to="/examinations">
              Explore more papers
            </Link>
          </div>
          {shared && <p role="status">{shared}</p>}
          {review && <Review id={attempt.id} />}
        </>
      ) : (
        <section className="empty-state">
          <h2>Your answers have been submitted.</h2>
          <p>
            The administrator has disabled result disclosure for this paper.
          </p>
          <Link className="button" to="/examinations">
            Explore examinations
          </Link>
        </section>
      )}
    </main>
  );
}
export default function ExamWorkspace() {
  const { id } = useParams();
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const {
    attempt,
    error,
    saveState,
    online,
    busy,
    answer,
    update,
    submit,
    reload,
    discardLocal,
  } = useAttempt(id);
  const [tick, setTick] = useState(Date.now);
  const [sync, setSync] = useState(() => ({
    server: Date.now(),
    client: Date.now(),
  }));
  const finish = useRef(null);
  const navigatorDialog = useRef(null);
  const timeoutInFlight = useRef(false);
  const lastTimeoutRequest = useRef(0);
  useEffect(() => {
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (attempt?.serverNow) {
      const client = Date.now();
      queueMicrotask(() =>
        setSync({ server: new Date(attempt.serverNow).getTime(), client }),
      );
    }
  }, [attempt?.serverNow]);
  const remaining = attempt
    ? Math.max(
        0,
        Math.ceil(
          (new Date(attempt.expiresAt).getTime() -
            (tick + sync.server - sync.client)) /
            1000,
        ),
      )
    : 0;
  useEffect(() => {
    if (
      attempt?.status !== "active" ||
      remaining > 0 ||
      timeoutInFlight.current ||
      !online ||
      Date.now() - lastTimeoutRequest.current < 5000
    )
      return;
    timeoutInFlight.current = true;
    lastTimeoutRequest.current = Date.now();
    submit(true)
      .catch(() => {})
      .finally(() => {
        timeoutInFlight.current = false;
      });
  }, [attempt?.status, remaining, online, submit]);
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
  if (!attempt)
    return (
      <main className="container section">
        <Brand />
        {error ? (
          <div className="error-box" role="alert">
            {error}
            <Button onClick={reload}>Retry</Button>
            <Link to="/examinations">Return to examinations</Link>
          </div>
        ) : (
          <p role="status">Recovering your examination…</p>
        )}
      </main>
    );
  if (attempt.status === "finalized")
    return (
      <div className="exam-shell">
        <header className="exam-topbar">
          <Brand />
          <Language />
        </header>
        <Result attempt={attempt} />
      </div>
    );
  const q = attempt.question;
  const currentAnswer =
    attempt.answers[q.id] ?? (q.type.endsWith("mcq") ? [] : "");
  const answeredCount = Object.values(attempt.answers).filter(hasAnswer).length;
  const disabled = busy || remaining <= 0;
  const navigator = (
    <div className="question-navigator">
      <div className="navigator-heading">
        <h3>{si ? "ප්‍රශ්න" : "Question navigator"}</h3>
        <span>
          {answeredCount}/{attempt.questionCount}
        </span>
      </div>
      <div className="navigator-grid">
        {attempt.order.map((questionId, index) => {
          const locked = !attempt.config.allowBack && index < attempt.current;
          const isAnswered = hasAnswer(attempt.answers[questionId]);
          const flagged = attempt.flags.includes(questionId);
          const visited = attempt.visited.includes(questionId);
          return (
            <button
              key={questionId}
              disabled={
                disabled ||
                locked ||
                !attempt.config.allowJump ||
                (!attempt.config.allowSkip &&
                  Math.abs(index - attempt.current) > 1)
              }
              aria-label={`Question ${index + 1}${locked ? ", locked" : isAnswered ? ", answered" : visited ? ", visited unanswered" : ", unvisited"}${flagged ? ", flagged" : ""}`}
              aria-current={index === attempt.current ? "step" : undefined}
              className={`${index === attempt.current ? "current" : ""} ${isAnswered ? "answered" : visited ? "visited" : ""} ${flagged ? "flagged" : ""}`}
              onClick={() =>
                update({ navigateTo: index })
                  .then(() => navigatorDialog.current?.close())
                  .catch(() => {})
              }
            >
              {locked ? <LockKeyhole size={14} /> : index + 1}
              {flagged && <Flag size={9} />}
            </button>
          );
        })}
      </div>
      <div className="navigator-legend">
        <span>✓ Answered</span>
        <span>○ Unvisited</span>
        <span>! Unanswered</span>
        <span>⚑ Flagged</span>
      </div>
      <p>
        {attempt.config.allowBack
          ? "Return to questions using the permitted controls."
          : "Previous questions stay locked. Flags do not unlock them."}
      </p>
    </div>
  );
  return (
    <div className="exam-shell">
      <header className="exam-topbar">
        <Brand />
        <span className="exam-header-title">
          {attempt.title[i18n.language] || attempt.title.en}
        </span>
        <div className={`compact-timer ${remaining < 60 ? "urgent" : ""}`}>
          <Clock3 size={18} />
          <span role="timer">{clockText(remaining)}</span>
        </div>
        <Language />
      </header>
      <main className="exam-grid">
        <div className="exam-main">
          <div className="exam-context">
            <span className="eyebrow">
              {si ? "කාල සීමා සහිත පුහුණුව" : "FOCUSED PRACTICE"}
            </span>
            <span
              className={`save-indicator ${online ? "" : "offline"}`}
              role="status"
            >
              {saveState}
            </span>
          </div>
          {error && (
            <div className="error-box" role="alert">
              {error}
              <div className="form-actions">
                <Button variant="secondary" onClick={reload}>
                  Retry save & sync
                </Button>
                <Button variant="secondary" onClick={discardLocal}>
                  Reload saved answers
                </Button>
              </div>
            </div>
          )}
          {!online && (
            <p className="offline-note">
              You are offline. Locally buffered answers cannot be guaranteed
              after the deadline. The timer continues.
            </p>
          )}
          {remaining <= 300 && (
            <p className={`time-warning ${remaining <= 60 ? "urgent" : ""}`}>
              {remaining === 0
                ? "Time is up. Finalizing saved answers…"
                : `${remaining <= 60 ? "Less than one minute" : "Less than five minutes"} remaining.`}
            </p>
          )}
          <article className="exam-question" key={q.id}>
            <div className="exam-question-top">
              <span>
                QUESTION {attempt.current + 1} OF {attempt.questionCount}
              </span>
              <span>
                {q.type.replaceAll("_", " ")} · {q.marks} marks
              </span>
            </div>
            <h1>{q.text}</h1>
            {q.imageUrl && (
              <img
                className="question-image"
                src={q.imageUrl}
                alt="Question illustration"
              />
            )}
            {q.type.endsWith("mcq") ? (
              <fieldset className="exam-options">
                <legend className="sr-only">Select your answer</legend>
                {q.options.map((option, index) => (
                  <label
                    className={`exam-option ${currentAnswer.includes(option.id) ? "selected" : ""}`}
                    key={option.id}
                  >
                    <input
                      type={q.type === "single_mcq" ? "radio" : "checkbox"}
                      name={`answer-${q.id}`}
                      disabled={disabled}
                      checked={currentAnswer.includes(option.id)}
                      onChange={(e) =>
                        answer(
                          q.type === "single_mcq"
                            ? [option.id]
                            : e.target.checked
                              ? [...currentAnswer, option.id]
                              : currentAnswer.filter((id) => id !== option.id),
                        )
                      }
                    />
                    <span className="option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span>
                      {option.text}
                      {option.imageUrl && (
                        <img
                          src={option.imageUrl}
                          alt={`Option ${index + 1} illustration`}
                        />
                      )}
                    </span>
                    {currentAnswer.includes(option.id) && <Check size={18} />}
                  </label>
                ))}
              </fieldset>
            ) : (
              <label className="short-answer-label">
                {si ? "ඔබේ පිළිතුර" : "Your answer"}
                <textarea
                  aria-label="Your answer"
                  disabled={disabled}
                  rows={q.type === "numerical" ? 2 : 4}
                  inputMode={q.type === "numerical" ? "decimal" : "text"}
                  maxLength={q.maxLength}
                  value={currentAnswer}
                  onChange={(e) => answer(e.target.value)}
                />
                <small>
                  {currentAnswer.length}/{q.maxLength} characters · saved
                  automatically
                </small>
              </label>
            )}
            <div className="question-secondary-actions">
              {attempt.config.allowFlag && (
                <button
                  disabled={disabled}
                  className={attempt.flags.includes(q.id) ? "active" : ""}
                  onClick={() =>
                    update({ flagged: !attempt.flags.includes(q.id) }).catch(
                      () => {},
                    )
                  }
                >
                  <Flag size={16} />
                  {attempt.flags.includes(q.id) ? "Flagged" : "Flag question"}
                </button>
              )}
              <button
                disabled={disabled || !hasAnswer(currentAnswer)}
                onClick={() => answer(q.type.endsWith("mcq") ? [] : "")}
              >
                Clear answer
              </button>
            </div>
          </article>
          <div className="exam-controls">
            <Button
              variant="secondary"
              disabled={
                disabled || !attempt.config.allowBack || attempt.current === 0
              }
              onClick={() =>
                update({ navigateTo: attempt.current - 1 }).catch(() => {})
              }
            >
              Previous
            </Button>
            <button
              className="mobile-navigator-button"
              onClick={() => navigatorDialog.current.showModal()}
            >
              <ListChecks size={18} />
              Questions
            </button>
            {attempt.current < attempt.questionCount - 1 ? (
              <Button
                disabled={
                  disabled ||
                  (!attempt.config.allowSkip && !hasAnswer(currentAnswer))
                }
                onClick={() =>
                  update({ navigateTo: attempt.current + 1 }).catch(() => {})
                }
              >
                Next question
              </Button>
            ) : (
              <Button
                disabled={disabled}
                onClick={() => finish.current.showModal()}
              >
                Finish examination
              </Button>
            )}
          </div>
          <button
            className="mobile-finish"
            disabled={disabled}
            onClick={() => finish.current.showModal()}
          >
            Submit & finish
          </button>
        </div>
        <aside className="exam-sidebar">
          <div className={`timer-card ${remaining <= 60 ? "urgent" : ""}`}>
            <span>TIME REMAINING</span>
            <strong>{clockText(remaining)}</strong>
            <progress max={attempt.durationSeconds} value={remaining} />
          </div>
          <div className="progress-card">
            <div>
              <strong>{answeredCount}</strong>
              <span>Answered</span>
            </div>
            <div>
              <strong>{attempt.questionCount - answeredCount}</strong>
              <span>Remaining</span>
            </div>
            <div>
              <strong>{attempt.flags.length}</strong>
              <span>Flagged</span>
            </div>
          </div>
          {navigator}
          <Button
            disabled={disabled}
            onClick={() => finish.current.showModal()}
          >
            Submit & finish
          </Button>
          <p className="exam-privacy">
            Your private attempt is secured to this browser session.
          </p>
        </aside>
      </main>
      <dialog
        ref={navigatorDialog}
        className="question-sheet"
        aria-label="Question navigator"
      >
        {navigator}
        <Button
          variant="secondary"
          onClick={() => navigatorDialog.current.close()}
        >
          Close navigator
        </Button>
      </dialog>
      <dialog
        ref={finish}
        className="finish-dialog"
        aria-labelledby="finish-title"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        <Trophy size={31} />
        <h2 id="finish-title">Ready to finish?</h2>
        <p>
          You have answered <b>{answeredCount}</b> of{" "}
          <b>{attempt.questionCount}</b> questions.{" "}
          {attempt.questionCount - answeredCount} unanswered ·{" "}
          {attempt.flags.length} flagged · {clockText(remaining)} remaining.
        </p>
        <p>
          Saved answers will be marked. You cannot change them after submission.
        </p>
        {error && (
          <p className="error-box" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => finish.current.close()}
          >
            Continue examination
          </Button>
          <Button
            disabled={busy}
            onClick={() =>
              submit()
                .then(() => finish.current?.close())
                .catch(() => {})
            }
          >
            {busy ? "Submitting…" : "Confirm submission"}
          </Button>
        </div>
      </dialog>
    </div>
  );
}
