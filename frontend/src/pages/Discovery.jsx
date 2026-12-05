import { usePageMetadata } from "../hooks/usePageMetadata";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { BookOpen, Search } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
export default function Discovery() {
  const { slug } = useParams();
  const { i18n, t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const si = i18n.language === "si";
  const local = (value) => value?.[i18n.language] || value?.en || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const exam = useQuery({
    queryKey: ["examination", slug],
    queryFn: async () =>
      (await api.get(`/examinations/${encodeURIComponent(slug)}`)).data
        .examination,
    enabled: !!slug,
  });
  const list = useQuery({
    queryKey: ["discovery", slug, exam.data?._id, params.toString()],
    enabled: !slug || !!exam.data,
    queryFn: async () =>
      (
        await api.get(slug ? "/categories" : "/examinations", {
          params: {
            page,
            search: params.get("search") || "",
            ...(slug ? { examination: exam.data._id } : {}),
          },
        })
      ).data,
  });
  const error = exam.error || list.error;
  usePageMetadata(local(exam.data?.title) || t("examinations"));
  return (
    <section className="container section">
      <div className="breadcrumbs">
        <Link to="/">{t("home")}</Link> /{" "}
        <Link to="/examinations">{t("examinations")}</Link>
        {slug && ` / ${local(exam.data?.title)}`}
      </div>
      <p className="eyebrow">EXAM GURU</p>
      <h1 className="page-title">
        {slug ? local(exam.data?.title) : t("examinations")}
      </h1>
      {exam.data && (
        <p className="discovery-description">{local(exam.data.description)}</p>
      )}
      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault();
          setParams({ search, page: "1" });
        }}
      >
        <label className="sr-only" htmlFor="search">
          {si ? "සොයන්න" : "Search examinations or categories"}
        </label>
        <Search size={19} />
        <input
          id="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={si ? "සොයන්න…" : "Search by title…"}
        />
        <Button>{si ? "සොයන්න" : "Search"}</Button>
      </form>
      {error ? (
        <div className="empty-state">
          <p role="alert">{errorMessage(error)}</p>
          <Button
            onClick={() => {
              if (exam.error) exam.refetch();
              else list.refetch();
            }}
          >
            {t("retry")}
          </Button>
        </div>
      ) : list.isPending || (slug && exam.isPending) ? (
        <div className="skeleton-grid" role="status" aria-label={t("loading")}>
          {[0, 1, 2].map((i) => (
            <div className="skeleton" key={i} />
          ))}
        </div>
      ) : (
        <>
          <div className="content-grid">
            {list.data?.items.map((item) => (
              <article className="content-card" key={item._id}>
                {item.coverImage ? (
                  <img
                    src={item.coverImage}
                    alt={local(item.title)}
                    loading="lazy"
                  />
                ) : (
                  <div className="card-cover">
                    <BookOpen size={42} strokeWidth={1.4} />
                  </div>
                )}
                <div className="content-card-body">
                  <h2>{local(item.title)}</h2>
                  <p>{local(item.shortDescription || item.description)}</p>
                  {slug ? (
                    <Link
                      className="button secondary"
                      to={`/examinations/${slug}/categories/${item._id}`}
                    >
                      {si ? "ප්‍රශ්න පත්‍ර බලන්න" : "Explore papers"}
                    </Link>
                  ) : (
                    <Link
                      className="button secondary"
                      to={`/examinations/${item.slug}`}
                    >
                      {si ? "කාණ්ඩ බලන්න" : "Explore categories"}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
          {list.data?.total === 0 && (
            <div className="empty-state">
              <BookOpen size={40} />
              <h2>{si ? "තවමත් අන්තර්ගතයක් නොමැත" : "No published content yet"}</h2>
              <p>
                {si
                  ? "පසුව නැවත පරීක්ෂා කරන්න."
                  : "Try another search or check back after examinations are published."}
              </p>
            </div>
          )}
          {list.data?.pages > 1 && (
            <div className="pagination">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() =>
                  setParams({
                    search: params.get("search") || "",
                    page: String(page - 1),
                  })
                }
              >
                {si ? "පෙර" : "Previous"}
              </Button>
              <span>
                {page} / {list.data.pages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= list.data.pages}
                onClick={() =>
                  setParams({
                    search: params.get("search") || "",
                    page: String(page + 1),
                  })
                }
              >
                {si ? "ඊළඟ" : "Next"}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
