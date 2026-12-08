import { useUiText } from "../locales/ui";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
export default function AdminAttempts({ role }) {
  const ui = useUiText();
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const [exportError, setExportError] = useState("");
  async function exportCsv() {
    try {
      const { data } = await api.get("/admin/attempt-export", {
        responseType: "blob",
      });
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "exam-guru-attempts.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setExportError(errorMessage(error));
    }
  }
  const query = useQuery({
    queryKey: ["admin-attempts", page],
    queryFn: async () =>
      (await api.get("/admin/attempts", { params: { page } })).data,
  });
  const moderation = useMutation({
    mutationFn: (item) =>
      api.patch(`/admin/attempts/${item._id}/moderation`, {
        excluded: item.excluded,
        hiddenNickname: item.hiddenNickname,
        reason: item.reason,
      }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-attempts"] });
      client.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
  return (
    <section>
      <div className="workspace-heading">
        <div>
          <p className="eyebrow">{ui("PERFORMANCE")}</p>
          <h1>{ui("Examination attempts")}</h1>
          <p>
            {ui(
              "Actual candidate attempts, final scores, and leaderboard eligibility.",
            )}
          </p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>
          {ui("Export CSV")}
        </Button>
      </div>
      {exportError && (
        <p className="error-box" role="alert">
          {exportError}
        </p>
      )}
      {moderation.isError && (
        <p className="error-box" role="alert">
          {errorMessage(moderation.error)}
        </p>
      )}
      {query.isPending ? (
        <p role="status">{ui("Loading attempts…")}</p>
      ) : query.isError ? (
        <p role="alert" className="error-box">
          {errorMessage(query.error)}
        </p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{ui("Candidate / paper")}</th>
                  <th>{ui("Status")}</th>
                  <th>{ui("Marks")}</th>
                  <th>{ui("Started")}</th>
                  {role === "super_admin" && <th>{ui("Leaderboard")}</th>}
                </tr>
              </thead>
              <tbody>
                {query.data.items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.nickname}</strong>
                      <small className="table-subtitle">
                        {item.paper?.title.en || ui("Historical paper")}
                      </small>
                    </td>
                    <td>{ui(item.status)}</td>
                    <td>
                      {item.result
                        ? `${item.result.finalMarks}/${item.result.maximumMarks}`
                        : ui("In progress")}
                    </td>
                    <td>{new Date(item.startedAt).toLocaleString()}</td>
                    {role === "super_admin" && (
                      <td>
                        <Button
                          variant="secondary"
                          disabled={moderation.isPending}
                          onClick={() => {
                            const reason = window.prompt(
                              ui(
                                "Reason for this moderation action (at least 3 characters)",
                              ),
                            );
                            if (reason?.trim().length >= 3)
                              moderation.mutate({
                                ...item,
                                excluded: !item.excluded,
                                reason: reason.trim(),
                              });
                          }}
                        >
                          {item.excluded
                            ? ui("Restore entry")
                            : ui("Exclude entry")}
                        </Button>
                        <Button
                          variant="secondary"
                          disabled={moderation.isPending}
                          onClick={() => {
                            const reason = window.prompt(
                              ui("Reason for changing nickname visibility"),
                            );
                            if (reason?.trim().length >= 3)
                              moderation.mutate({
                                ...item,
                                hiddenNickname: !item.hiddenNickname,
                                reason: reason.trim(),
                              });
                          }}
                        >
                          {item.hiddenNickname
                            ? ui("Restore nickname")
                            : ui("Hide nickname")}
                        </Button>
                        {item.moderationHistory?.length > 0 && (
                          <small className="table-subtitle">
                            {item.moderationHistory.at(-1).reason}
                          </small>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!query.data.total && (
            <div className="empty-state">
              <h2>{ui("No attempts yet")}</h2>
              <p>
                {ui(
                  "Publish an examination to begin collecting real practice results.",
                )}
              </p>
            </div>
          )}
          {query.data.pages > 1 && (
            <div className="pagination">
              <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                {ui("Previous")}
              </Button>
              <span>
                {page}/{query.data.pages}
              </span>
              <Button
                disabled={page >= query.data.pages}
                onClick={() => setPage(page + 1)}
              >
                {ui("Next")}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
