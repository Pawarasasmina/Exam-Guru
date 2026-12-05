import { usePageMetadata } from "../hooks/usePageMetadata";
import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Clock3, FileQuestion, Trophy, ShieldCheck } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
import { paperRules } from "../features/examination/rules";
import "../features/examination/examination.css";
export default function PaperInstructions() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const local = (value) => value?.[i18n.language] || value?.en;
  const [nickname, setNickname] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [consent, setConsent] = useState(false);
  const dialog = useRef(null);
  const query = useQuery({
    queryKey: ["paper-summary", id],
    queryFn: async () => (await api.get(`/papers/${id}`)).data,
  });
  const start = useMutation({
    mutationFn: async () => {
      await api.post("/guest");
      return (
        await api.post(`/papers/${id}/attempts`, {
          nickname: nickname.trim(),
          acknowledged,
          consent,
        })
      ).data;
    },
    onSuccess: (attempt) => navigate(`/exam/${attempt.id}`),
  });
  usePageMetadata(local(query.data?.title) || "Examination instructions");
  if (query.isPending)
    return (
      <main className="container section" role="status">
        Loading examination…
      </main>
    );
  if (query.isError)
    return (
      <main className="container section">
        <p className="error-box" role="alert">
          {errorMessage(query.error)}
        </p>
        <Button onClick={() => query.refetch()}>Retry</Button>
      </main>
    );
  const paper = query.data;
  return (
    <section className="container section instruction-page">
      <Link className="builder-back" to="/examinations">
        {si ? "විභාග සොයන්න" : "Explore examinations"}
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
            {paper.durationSeconds / 60} minutes
          </span>
          <span>
            <FileQuestion />
            {paper.questionCount} questions
          </span>
          <span>
            <Trophy />
            {paper.maximumMarks} marks
          </span>
        </div>
        <Button onClick={() => dialog.current.showModal()}>
          {si ? "උපදෙස් කියවා ආරම්භ කරන්න" : "Read instructions & begin"}
        </Button>
        <Link className="text-link" to={`/leaderboards/${id}`}>
          View leaderboard
        </Link>
      </div>
      <div className="instruction-notes">
        <h2>{si ? "ඔබේ පුහුණුව ගැන" : "A practice space built around you."}</h2>
        <p>
          Work at your own pace within the time limit. Your answers are saved as
          you go. No account is needed; your private results belong to this
          browser session.
        </p>
      </div>
      <dialog
        ref={dialog}
        className="instructions-dialog"
        aria-labelledby="instructions-title"
        onCancel={(e) => {
          if (start.isPending) e.preventDefault();
        }}
      >
        <div className="instructions-dialog-inner">
          <p className="eyebrow">BEFORE YOU BEGIN</p>
          <h2 id="instructions-title">{local(paper.title)}</h2>
          <div className="paper-facts">
            <span>{paper.mcqCount} MCQs</span>
            <span>{paper.shortAnswerCount} short answers</span>
            <span>{paper.durationSeconds / 60} minutes</span>
          </div>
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
          <form
            onSubmit={(e) => {
              e.preventDefault();
              start.mutate();
            }}
          >
            <label htmlFor="candidate-name">
              {si ? "නම හෝ අන්වර්ථ නාමය" : "Your name or nickname"}
            </label>
            <input
              id="candidate-name"
              value={nickname}
              minLength={2}
              maxLength={50}
              required
              autoComplete="nickname"
              onChange={(e) => setNickname(e.target.value)}
            />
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
                Not yet
              </Button>
              <Button
                disabled={
                  start.isPending || nickname.trim().length < 2 || !acknowledged
                }
              >
                {start.isPending ? "Starting…" : "Start examination"}
              </Button>
            </div>
            <p className="field-hint">
              The timer starts only after your attempt is successfully created.
              Starting again resumes an active attempt.
            </p>
          </form>
        </div>
      </dialog>
    </section>
  );
}
