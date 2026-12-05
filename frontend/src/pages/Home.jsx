import { usePageMetadata } from "../hooks/usePageMetadata";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  BookOpen,
  Target,
  ChartNoAxesCombined,
  Check,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import { motion as Motion } from "motion/react";
import PublicHighlights from "../components/public/PublicHighlights";
export default function Home() {
  usePageMetadata("Prepare smarter. Achieve more.");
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
      <PublicHighlights />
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
