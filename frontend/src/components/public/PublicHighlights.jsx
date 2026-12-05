import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "../../services/api";
export default function PublicHighlights() {
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const local = (value) => value?.[i18n.language] || value?.en;
  const query = useQuery({
    queryKey: ["home-examinations"],
    queryFn: async () =>
      (await api.get("/examinations", { params: { limit: 6 } })).data,
    staleTime: 60000,
  });
  return (
    <section className="container section home-examinations">
      <div className="home-section-heading">
        <div>
          <p className="eyebrow">YOUR NEXT STEP</p>
          <h2>{si ? "විභාග සොයන්න" : "Find the examination for you."}</h2>
        </div>
        <Link className="text-link" to="/examinations">
          {si ? "සියල්ල බලන්න" : "View all examinations"}
        </Link>
      </div>
      {query.isPending ? (
        <div
          className="skeleton-grid"
          role="status"
          aria-label="Loading examinations"
        >
          {[1, 2, 3].map((id) => (
            <div className="skeleton" key={id} />
          ))}
        </div>
      ) : query.isError ? (
        <p>
          Examination discovery is temporarily unavailable.{" "}
          <Link to="/examinations">Try the examination directory.</Link>
        </p>
      ) : !query.data.items.length ? (
        <p>Examinations will appear here once administrators publish them.</p>
      ) : (
        <div className="content-grid">
          {query.data.items.map((exam) => (
            <article className="content-card" key={exam._id}>
              {exam.coverImage ? (
                <img
                  loading="lazy"
                  src={exam.coverImage}
                  alt={local(exam.title)}
                />
              ) : (
                <div className="card-cover">
                  <BookOpen size={40} />
                </div>
              )}
              <div className="content-card-body">
                <h3>{local(exam.title)}</h3>
                <p>{local(exam.shortDescription)}</p>
                <Link
                  className="button secondary"
                  to={`/examinations/${exam.slug}`}
                >
                  Explore examination
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
