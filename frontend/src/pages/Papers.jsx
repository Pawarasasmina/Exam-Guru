import { useUiText } from "../locales/ui";
import { usePageMetadata } from "../hooks/usePageMetadata";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Clock3, FileQuestion, Award, BookOpen } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
import "../features/examination/examination.css";
export default function Papers() {
  const ui = useUiText();
  const { slug, category } = useParams();
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const local = (value) => value?.[i18n.language] || value?.en;
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const exam = useQuery({
    queryKey: ["examination", slug],
    queryFn: async () =>
      (await api.get(`/examinations/${encodeURIComponent(slug)}`)).data
        .examination,
  });
  const papers = useQuery({
    queryKey: ["published-papers", exam.data?._id, category, params.toString()],
    enabled: !!exam.data,
    queryFn: async () =>
      (
        await api.get("/papers", {
          params: {
            examination: exam.data._id,
            category,
            page: params.get("page") || 1,
            search: params.get("search") || "",
            language: params.get("language") || "",
          },
        })
      ).data,
  });
  const error = exam.error || papers.error;
  usePageMetadata(
    local(exam.data?.title)
      ? local(exam.data.title) + " ? Papers"
      : "Examination papers",
  );
  return (
    <section className="container section browse-page paper-browse-page">
      <div className="breadcrumbs">
        <Link to="/examinations">{si ? "විභාග" : "Examinations"}</Link> /{" "}
        <Link to={`/examinations/${slug}`}>{local(exam.data?.title)}</Link> /{" "}
        {si ? "ප්‍රශ්න පත්‍ර" : "Papers"}
      </div>
      <h1 className="page-title">{si ? "ප්‍රශ්න පත්‍ර" : "Question papers"}</h1>
      <p className="browse-intro">
        {si
          ? "ඔබේ වේගයෙන් ඉගෙන ගන්න. විශ්වාසයෙන් ඉදිරියට යන්න."
          : "A focused examination, clear feedback, and one more step forward."}
      </p>
      <form
        className="paper-filters"
        onSubmit={(e) => {
          e.preventDefault();
          setParams({ ...Object.fromEntries(params), search, page: "1" });
        }}
      >
        <input
          aria-label={ui("Search papers")}
          placeholder={ui("Search papers…")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label={ui("Paper language filter")}
          value={params.get("language") || ""}
          onChange={(e) =>
            setParams({
              search: params.get("search") || "",
              language: e.target.value,
              page: "1",
            })
          }
        >
          <option value="">{ui("All languages")}</option>
          <option value="en">English</option>
          <option value="si">සිංහල</option>
        </select>
        <Button>{si ? "සොයන්න" : "Search"}</Button>
      </form>
      {error ? (
        <div className="error-box" role="alert">
          {errorMessage(error)}
          <Button
            onClick={() => {
              exam.refetch();
              papers.refetch();
            }}
          >
            {ui("Retry")}
          </Button>
        </div>
      ) : papers.isPending ? (
        <div
          className="skeleton-grid"
          role="status"
          aria-label="Loading papers"
        >
          {[1, 2, 3].map((id) => (
            <div className="skeleton" key={id} />
          ))}
        </div>
      ) : (
        <>
          <div className="content-grid">
            {papers.data.items.map((paper) => (
              <article className="content-card paper-card" key={paper.id}>
                <div className="card-cover">
                  {paper.coverImage ? (
                    <img src={paper.coverImage} alt={local(paper.title)} />
                  ) : (
                    <BookOpen size={40} />
                  )}
                  <span>{paper.language === "si" ? "සිංහල" : "English"}</span>
                </div>
                <div className="content-card-body">
                  <p className="eyebrow">{local(paper.categoryTitle)}</p>
                  <h2>{local(paper.title)}</h2>
                  <p>{local(paper.description)}</p>
                  <div className="paper-facts">
                    <span>
                      <Clock3 size={15} />
                      {paper.durationSeconds / 60}
                      {ui(" min")}
                    </span>
                    <span>
                      <FileQuestion size={15} />
                      {paper.questionCount}
                      {ui(" questions")}
                    </span>
                    <span>
                      <Award size={15} />
                      {paper.maximumMarks}
                      {ui(" marks")}
                    </span>
                  </div>
                  <Link className="button" to={`/papers/${paper.id}`}>
                    {si ? "උපදෙස් සහ ආරම්භය" : "Instructions & start"}
                  </Link>
                </div>
              </article>
            ))}
          </div>
          {!papers.data.items.length && (
            <div className="empty-state">
              <BookOpen size={40} />
              <h2>
                {si ? "තවමත් ප්‍රකාශිත ප්‍රශ්න පත්‍ර නැත" : "No published papers yet"}
              </h2>
              <p>
                {ui(
                  "Drafts are visible to administrators until their questions are ready and published.",
                )}
              </p>
            </div>
          )}
          {papers.data.pages > 1 && (
            <div className="pagination">
              <Button
                variant="secondary"
                disabled={Number(params.get("page") || 1) === 1}
                onClick={() =>
                  setParams({
                    ...Object.fromEntries(params),
                    page: String(Number(params.get("page") || 1) - 1),
                  })
                }
              >
                {ui("Previous")}
              </Button>
              <span>
                {params.get("page") || 1} / {papers.data.pages}
              </span>
              <Button
                variant="secondary"
                disabled={Number(params.get("page") || 1) >= papers.data.pages}
                onClick={() =>
                  setParams({
                    ...Object.fromEntries(params),
                    page: String(Number(params.get("page") || 1) + 1),
                  })
                }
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
