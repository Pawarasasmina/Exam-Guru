import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Trophy } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
import { usePageMetadata } from "../hooks/usePageMetadata";
export default function LeaderboardDirectory() {
  const [params, setParams] = useSearchParams();
  const { i18n } = useTranslation();
  const page = Number(params.get("page")) || 1;
  usePageMetadata("Paper leaderboards");
  const query = useQuery({
    queryKey: ["leaderboard-directory", page],
    queryFn: async () =>
      (await api.get("/leaderboards", { params: { page } })).data,
  });
  return (
    <section className="container section">
      <p className="eyebrow">EXAM GURU</p>
      <h1 className="page-title">
        {i18n.language === "si"
          ? "ප්‍රශ්න පත්‍ර ශ්‍රේණිගත කිරීම්"
          : "Paper leaderboards"}
      </h1>
      <p>
        Compare eligible attempts on the same paper version. Participation is
        always optional.
      </p>
      {query.isPending ? (
        <p role="status">Loading leaderboards…</p>
      ) : query.isError ? (
        <p role="alert" className="error-box">
          {errorMessage(query.error)}
        </p>
      ) : (
        <>
          <div className="content-grid">
            {query.data.items.map((paper) => (
              <article className="content-card" key={paper.id}>
                <div className="card-cover">
                  <Trophy size={40} />
                </div>
                <div className="content-card-body">
                  <p>
                    {paper.examinationTitle[i18n.language] ||
                      paper.examinationTitle.en}
                  </p>
                  <h2>{paper.title[i18n.language] || paper.title.en}</h2>
                  <p>
                    Version {paper.versionNumber} · {paper.maximumMarks} marks
                  </p>
                  <Link
                    className="button secondary"
                    to={`/leaderboards/${paper.id}`}
                  >
                    View leaderboard
                  </Link>
                </div>
              </article>
            ))}
          </div>
          {!query.data.items.length && (
            <div className="empty-state">
              <h2>No public leaderboards yet</h2>
              <p>
                Published papers with leaderboards enabled will appear here.
              </p>
            </div>
          )}
          {query.data.pages > 1 && (
            <div className="pagination">
              <Button
                disabled={page <= 1}
                onClick={() => setParams({ page: String(page - 1) })}
              >
                Previous
              </Button>
              <span>
                {page}/{query.data.pages}
              </span>
              <Button
                disabled={page >= query.data.pages}
                onClick={() => setParams({ page: String(page + 1) })}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
