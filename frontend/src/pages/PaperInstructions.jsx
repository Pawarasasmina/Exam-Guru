import { useUiText } from "../locales/ui";
import { usePageMetadata } from "../hooks/usePageMetadata";
import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Clock3,
  FileQuestion,
  Trophy,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  UserRound,
} from "lucide-react";
import { useNicknameAvailability } from "../features/examination/useNicknameAvailability";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
import { paperRules } from "../features/examination/rules";
import "../features/examination/examination.css";
export default function PaperInstructions() {
  const ui = useUiText();
  const { id } = useParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const local = (value) => value?.[i18n.language] || value?.en;
  const [nickname, setNickname] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [consent, setConsent] = useState(false);
  const dialog = useRef(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const query = useQuery({
    queryKey: ["paper-summary", id],
    queryFn: async () => (await api.get(`/papers/${id}`)).data,
  });
  const start = useMutation({
    mutationFn: async () => {
      await availability.ensureGuest();
      return (
        await api.post(`/papers/${id}/attempts`, {
          nickname: nickname.trim(),
          acknowledged,
          consent,
        })
      ).data;
    },
    onSuccess: (attempt) => navigate(`/exam/${attempt.id}`),
    onError: (error) => {
      if (
        error.response?.status === 409 &&
        error.response?.data?.error?.includes("nickname")
      )
        availability.markTaken();
    },
  });
  const availability = useNicknameAvailability({
    nickname,
    paperId: id,
    version: query.data?.version,
    enabled: dialogOpen && !!query.data?.config.leaderboard,
  });
  usePageMetadata(local(query.data?.title) || "Examination instructions");
  if (query.isPending)
    return (
      <main className="container section" role="status">
        {ui("Loading examination…")}
      </main>
    );
  if (query.isError)
    return (
      <main className="container section">
        <p className="error-box" role="alert">
          {errorMessage(query.error)}
        </p>
        <Button onClick={() => query.refetch()}>{ui("Retry")}</Button>
      </main>
    );
  const paper = query.data;
  return (
    <section className="container section instruction-page">
      <Link className="builder-back" to="/examinations">
        {si ? "විභාග සොයන්න" : ui("Explore examinations")}
      </Link>
      <div className="instruction-hero">
        <span className="library-icon">
          <ShieldCheck size={27} />
        </span>
        <p className="eyebrow">
          {local(paper.examinationTitle)} / {local(paper.categoryTitle)}
        </p>
        <h1>{local(paper.title)}</h1>
        <p>{local(paper.description)}</p>
        <div className="instruction-stats">
          <span>
            <Clock3 />
            {paper.durationSeconds / 60}
            {ui(" minutes")}
          </span>
          <span>
            <FileQuestion />
            {paper.questionCount}
            {ui(" questions")}
          </span>
          <span>
            <Trophy />
            {paper.maximumMarks}
            {ui(" marks")}
          </span>
        </div>
        <Button
          onClick={() => {
            setDialogOpen(true);
            dialog.current.showModal();
          }}
        >
          {si ? "උපදෙස් කියවා ආරම්භ කරන්න" : "Read instructions & begin"}
        </Button>
        <Link className="text-link" to={`/leaderboards/${id}`}>
          {ui("View leaderboard")}
        </Link>
      </div>
      <div className="instruction-notes">
        <h2>{si ? "ඔබේ පුහුණුව ගැන" : "A practice space built around you."}</h2>
        <p>
          {ui(
            "Work at your own pace within the time limit. Your answers are saved as you go. No account is needed; your private results belong to this browser session.",
          )}
        </p>
      </div>
      <dialog
        ref={dialog}
        className="instructions-dialog"
        aria-labelledby="instructions-title"
        onClose={() => setDialogOpen(false)}
        onCancel={(e) => {
          if (start.isPending) e.preventDefault();
        }}
      >
        <div className="instructions-dialog-inner">
          <p className="eyebrow">{si ? "ආරම්භ කිරීමට පෙර" : "BEFORE YOU BEGIN"}</p>
          <h2 id="instructions-title">{local(paper.title)}</h2>
          <div className="paper-facts">
            <span>
              {paper.mcqCount}
              {ui(" MCQs")}
            </span>
            <span>
              {paper.shortAnswerCount}
              {ui(" short answers")}
            </span>
            <span>
              {paper.durationSeconds / 60}
              {ui(" minutes")}
            </span>
          </div>
          <details className="start-rules">
            <summary>
              {si ? "විභාග නීති සහ උපදෙස්" : "Examination rules & instructions"}
            </summary>
            <ul className="exam-rules">
              {paperRules(paper.config, paper.durationSeconds / 60, si).map(
                (rule) => (
                  <li key={rule}>{rule}</li>
                ),
              )}
            </ul>
            {(paper.config.instructions[i18n.language] ||
              paper.config.instructions.en) && (
              <p className="custom-instructions">
                {paper.config.instructions[i18n.language] ||
                  paper.config.instructions.en}
              </p>
            )}
          </details>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                !availability.valid ||
                (consent && ["checking", "taken"].includes(availability.status))
              )
                return;
              start.mutate();
            }}
          >
            <label htmlFor="candidate-name">
              {si ? "නම හෝ අන්වර්ථ නාමය" : "Your name or nickname"}
            </label>
            <div className={`nickname-field ${availability.status}`}>
              <UserRound
                size={18}
                className="nickname-person"
                aria-hidden="true"
              />
              <input
                id="candidate-name"
                value={nickname}
                minLength={2}
                maxLength={50}
                required
                autoComplete="nickname"
                autoCapitalize="none"
                spellCheck={false}
                aria-describedby="nickname-feedback"
                aria-invalid={
                  availability.status === "invalid" ||
                  (consent && availability.status === "taken")
                }
                onChange={(e) => {
                  setNickname(e.target.value);
                  start.reset();
                }}
              />
              {availability.status === "available" && (
                <CheckCircle2
                  className="nickname-icon"
                  size={20}
                  aria-hidden="true"
                />
              )}
              {["taken", "invalid"].includes(availability.status) && (
                <XCircle
                  className="nickname-icon"
                  size={20}
                  aria-hidden="true"
                />
              )}
              {availability.status === "checking" && (
                <LoaderCircle
                  className="nickname-icon nickname-loading"
                  size={20}
                  aria-hidden="true"
                />
              )}
            </div>
            <p
              id="nickname-feedback"
              className={`nickname-feedback ${availability.status}`}
              role="status"
              aria-live="polite"
            >
              {availability.status === "available"
                ? si
                  ? "මෙම ලකුණු පුවරුව සඳහා නම භාවිත කළ හැක."
                  : "Available for this leaderboard."
                : availability.status === "taken"
                  ? si
                    ? "මෙම නම භාවිතයේ ඇත. වෙනත් නමක් තෝරන්න හෝ ප්‍රතිඵලය පෞද්ගලිකව තබන්න."
                    : "This name is taken. Choose another or keep your result private."
                  : availability.status === "checking"
                    ? si
                      ? "නම පරීක්ෂා කරමින්…"
                      : "Checking availability…"
                    : availability.status === "invalid"
                      ? si
                        ? "අක්ෂර 2–50 අතර නමක් යොදන්න. පාලන සංකේත භාවිත නොකරන්න."
                        : "Use 2–50 characters, without markup or control characters."
                      : availability.status === "error"
                        ? si
                          ? "දැන් පරීක්ෂා කළ නොහැක. ආරම්භයේදී නැවත පරීක්ෂා වේ."
                          : "Could not check now. We’ll verify when you start."
                        : si
                          ? "මෙය ඔබගේ පෙන්වන නම පමණි; ගිණුමක් නොවේ."
                          : "A display name, not an account. Checked for this paper’s leaderboard."}
            </p>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                required
              />
              {si
                ? "මම උපදෙස් කියවා පිළිගනිමි."
                : "I have read and agree to the examination instructions."}
            </label>
            {paper.config.leaderboard && (
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                {si
                  ? "මගේ නම පොදු ශ්‍රේණිගත කිරීමේ පෙන්වීමට එකඟ වෙමි."
                  : "I consent to displaying my nickname and score on the public leaderboard. (Optional)"}
              </label>
            )}
            {start.isError && (
              <p className="error-box" role="alert">
                {errorMessage(start.error)}
              </p>
            )}
            <div className="form-actions">
              <Button
                variant="secondary"
                type="button"
                disabled={start.isPending}
                onClick={() => dialog.current.close()}
              >
                {si ? "පසුව" : "Not yet"}
              </Button>
              <Button
                disabled={
                  start.isPending ||
                  !availability.valid ||
                  !acknowledged ||
                  (consent &&
                    ["checking", "taken"].includes(availability.status))
                }
              >
                {start.isPending
                  ? si
                    ? "ආරම්භ කරමින්…"
                    : "Starting…"
                  : si
                    ? "විභාගය ආරම්භ කරන්න"
                    : "Start examination"}
              </Button>
            </div>
            <p className="field-hint">
              {ui(
                "The timer starts only after your attempt is successfully created. Starting again resumes an active attempt.",
              )}
            </p>
          </form>
        </div>
      </dialog>
    </section>
  );
}
