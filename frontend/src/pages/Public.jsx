import { Link, NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  BookOpen,
  Target,
  ChartNoAxesCombined,
  Check,
  Sparkles,
  Globe2,
} from "lucide-react";
import { motion as Motion } from "motion/react";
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
            <Link to="/admin">{t("login")}</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          © {new Date().getFullYear()} Exam Guru.{" "}
          <span>{t("independent")}</span>
        </div>
      </footer>
    </>
  );
}
export function Home() {
  const { t } = useTranslation();
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="small-line" />
            {t("badge")}
          </div>
          <h1>
            {t("title")}
            <br />
            <span>{t("titleAccent")}</span>
          </h1>
          <p className="intro">{t("intro")}</p>
          <div className="hero-actions">
            <Link className="button" to="/examinations">
              <BookOpen size={18} />
              {t("explore")}
            </Link>
            <a className="text-link" href="#how">
              {t("how")}
            </a>
          </div>
          <p className="free-note">
            <span>
              <Check size={14} />
            </span>
            {t("free")}
          </p>
        </div>
        <Motion.div
          className="hero-art"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          aria-hidden="true"
        >
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-spark">
            <Sparkles size={25} />
          </div>
          <div className="study-card">
            <div className="study-card-top">
              <span className="mini-logo">
                <GraduationCap />
              </span>
              <span>
                THE NEXT STEP
                <br />
                <b>IS YOURS.</b>
              </span>
            </div>
            <div className="art-label">A FOCUSED MIND. A BRIGHTER FUTURE.</div>
            <div className="book-stack">
              <div className="book book-violet">KNOWLEDGE</div>
              <div className="book book-white">
                PRACTICE <span>✦</span>
              </div>
              <div className="book book-indigo">POSSIBILITY</div>
            </div>
            <div className="art-baseline">
              <span>Learn at your pace.</span>
              <span>✦</span>
            </div>
          </div>
          <div className="floating-note">
            <span className="note-check">
              <Check />
            </span>
            <div>
              <b>One step closer.</b>
              <small>Every practice makes progress.</small>
            </div>
          </div>
        </Motion.div>
      </section>
      <div className="principles">
        <div className="container">
          <span>
            <BookOpen size={20} /> Sinhala & English
          </span>
          <span>
            <Target size={20} /> Focused practice
          </span>
          <span>
            <ChartNoAxesCombined size={20} /> Meaningful feedback
          </span>
          <span>
            <GraduationCap size={20} /> Made for Sri Lanka
          </span>
        </div>
      </div>
      <section id="how" className="container section">
        <div className="section-heading">
          <p className="eyebrow">EXAM GURU</p>
          <h2>{t("how")}</h2>
        </div>
        <div className="steps">
          {[BookOpen, Target, ChartNoAxesCombined].map((Icon, i) => (
            <article className="step" key={i}>
              <span className="step-icon">
                <Icon size={24} />
              </span>
              <h3>{t(`step${i + 1}`)}</h3>
              <p>{t(`detail${i + 1}`)}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="container launch-panel">
        <div>
          <span className="eyebrow">{t("examinations")}</span>
          <h2>{t("preparing")}</h2>
          <p>{t("preparingText")}</p>
        </div>
        <BookOpen size={65} strokeWidth={1} />
      </section>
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
