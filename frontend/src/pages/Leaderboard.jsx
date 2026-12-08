import { useUiText } from "../locales/ui";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { clockText } from "./ExamWorkspace";
import "../features/examination/examination.css";
export default function Leaderboard() {
  const ui = useUiText();
  const { id } = useParams();
  const [params] = useSearchParams();
  const query = useQuery({
    queryKey: ["leaderboard", id, params.get("version")],
    queryFn: async () =>
      (
        await api.get(`/papers/${id}/leaderboard`, {
          params: {
            ...(params.get("version")
              ? { version: params.get("version") }
              : {}),
          },
        })
      ).data,
  });
  return (
    <section className="container section leaderboard-page">
      <p className="eyebrow">{ui("EXAM GURU LEADERBOARD")}</p>
      <h1 className="page-title">{ui("Practice. Progress. Rise.")}</h1>
      <p>
        {ui(
          "Top ten eligible results for the same published paper version. Only each guest browser’s best consenting attempt is included.",
        )}
      </p>
      {query.isPending ? (
        <p role="status">{ui("Loading leaderboard…")}</p>
      ) : query.isError ? (
        <p role="alert" className="error-box">
          {errorMessage(query.error)}
        </p>
      ) : !query.data.items.length ? (
        <div className="empty-state">
          <Trophy size={40} />
          <h2>{ui("Be the first to set the pace.")}</h2>
          <p>
            {ui("No eligible results have been submitted for this version.")}
          </p>
        </div>
      ) : (
        <>
          <div className="leaderboard-podium">
            {query.data.items.slice(0, 3).map((row) => (
              <article
                className={`podium-place place-${row.rank}`}
                key={row.rank}
              >
                <Trophy size={30} />
                <span>#{row.rank}</span>
                <h2>{row.nickname}</h2>
                <strong>
                  {row.finalMarks} / {row.maximumMarks}
                </strong>
                <small>{clockText(row.duration)}</small>
              </article>
            ))}
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{ui("Rank")}</th>
                  <th>{ui("Nickname")}</th>
                  <th>{ui("Marks")}</th>
                  <th>{ui("Percentage")}</th>
                  <th>{ui("Time")}</th>
                </tr>
              </thead>
              <tbody>
                {query.data.items.map((row) => (
                  <tr key={row.rank}>
                    <td>#{row.rank}</td>
                    <td>{row.nickname}</td>
                    <td>
                      {row.finalMarks} / {row.maximumMarks}
                    </td>
                    <td>{row.percentage}%</td>
                    <td>{clockText(row.duration)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {query.data?.ownRank && (
        <p className="save-success">
          {ui("Your best eligible attempt is ranked #")}
          {query.data.ownRank}.
        </p>
      )}
      <Link className="button secondary" to={`/papers/${id}`}>
        {ui("View examination")}
      </Link>
      <p className="field-hint">
        {ui(
          "Guest identities do not verify unique people. Exam Guru is an independent preparation platform.",
        )}
      </p>
    </section>
  );
}
