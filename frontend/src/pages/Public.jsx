import { useUiText } from "../locales/ui";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Globe2, Menu, X } from "lucide-react";
export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Exam Guru home">
      <img className="brand-image" src="/examguru%20logo.jpeg" alt="" />
    </Link>
  );
}
export function Language() {
  const ui = useUiText();
  const { i18n } = useTranslation();
  return (
    <button
      className="language"
      onClick={() => i18n.changeLanguage(i18n.language === "si" ? "en" : "si")}
      aria-label={ui("Switch language")}
    >
      <Globe2 size={17} />
      {i18n.language === "si" ? "English" : "සිංහල"}
    </button>
  );
}
export function PublicLayout() {
  const ui = useUiText();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const menu = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);
  useEffect(() => {
    menu.current?.close();
  }, [location.pathname]);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const close = () => {
      if (media.matches) menu.current?.close();
    };
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, []);
  const closeMenu = () => menu.current.close();
  return (
    <>
      <a className="skip-link" href="#main">
        {ui("Skip to content")}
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
          <button
            className="public-menu-button"
            type="button"
            aria-label={i18n.language === "si" ? "මෙනුව විවෘත කරන්න" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            onClick={() => {
              setMenuOpen(true);
              menu.current.showModal();
            }}
          >
            <Menu size={23} />
          </button>
          <Link className="button nav-cta" to="/examinations">
            {t("explore")}
          </Link>
        </div>
      </header>
      <dialog
        ref={menu}
        id="public-mobile-menu"
        className="public-mobile-menu"
        aria-labelledby="public-menu-title"
        onClose={() => setMenuOpen(false)}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls = [
            ...event.currentTarget.querySelectorAll("button, a[href]"),
          ];
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        <div className="public-menu-heading">
          <h2 id="public-menu-title">
            {i18n.language === "si" ? "මෙනුව" : "Menu"}
          </h2>
          <button
            type="button"
            aria-label={i18n.language === "si" ? "මෙනුව වසන්න" : "Close menu"}
            onClick={closeMenu}
          >
            <X size={23} />
          </button>
        </div>
        <nav
          aria-label="Mobile navigation"
          onClick={(event) => {
            if (event.target.closest("a")) closeMenu();
          }}
        >
          <NavLink to="/" end>
            {t("home")}
          </NavLink>
          <NavLink to="/examinations">{t("examinations")}</NavLink>
          <NavLink to="/leaderboards">{t("leaderboards")}</NavLink>
          <NavLink to="/about">{t("about")}</NavLink>
        </nav>
      </dialog>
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
            <Link to="/privacy">{ui("Privacy")}</Link>
            <Link to="/terms">{ui("Terms")}</Link>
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
