import { Link, NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { GraduationCap, Globe2 } from "lucide-react";
export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Exam Guru home">
      <span className="brand-icon">
        <GraduationCap size={25} />
      </span>
      <span>
        exam<span className="brand-light">guru</span>
        <span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
export function Language() {
  const { i18n } = useTranslation();
  return (
    <button
      className="language"
      onClick={() => i18n.changeLanguage(i18n.language === "si" ? "en" : "si")}
      aria-label="Switch language"
    >
      <Globe2 size={17} />
      {i18n.language === "si" ? "English" : "සිංහල"}
    </button>
  );
}
export function PublicLayout() {
  const { t } = useTranslation();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="container header-inner">
          <Brand />
          <nav aria-label="Main navigation">
            <NavLink to="/">{t("home")}</NavLink>
            <NavLink to="/examinations">{t("examinations")}</NavLink>
            <NavLink to="/leaderboards">{t("leaderboards")}</NavLink>
            <NavLink to="/about">{t("about")}</NavLink>
          </nav>
          <Language />
          <Link className="button nav-cta" to="/examinations">
            {t("explore")}
          </Link>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer>
        <div className="container footer-top">
          <div>
            <Brand />
            <p>{t("tagline")}</p>
          </div>
          <div className="footer-links">
            <Link to="/about">{t("about")}</Link>
            <Link to="/examinations">{t("examinations")}</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/admin">{t("login")}</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          © {new Date().getFullYear()} Exam Guru. by neuriOx IT.{" "}
          <span>{t("independent")}</span>
        </div>
      </footer>
    </>
  );
}
export function About() {
  const { t } = useTranslation();
  return (
    <section className="container section prose">
      <p className="eyebrow">EXAM GURU</p>
      <h1 className="page-title">{t("about")}</h1>
      <p>{t("aboutText")}</p>
      <p>{t("independent")}</p>
    </section>
  );
}
export function NotFound() {
  const { t } = useTranslation();
  return (
    <section className="container section empty-state">
      <h1>{t("notFound")}</h1>
      <Link className="button" to="/">
        {t("returnHome")}
      </Link>
    </section>
  );
}
