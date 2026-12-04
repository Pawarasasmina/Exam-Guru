import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Layers3,
  FolderOpen,
  Files,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { Brand, Language } from "../../pages/Public";
import { Button } from "../ui/Button";
import { useAdminCopy } from "../../locales/admin";
import { errorMessage } from "../../services/api";
import "./admin.css";
const navigation = [
  { to: "/admin", label: "dashboard", icon: LayoutDashboard },
  { to: "/admin/exam-types", label: "examTypes", icon: Layers3 },
  { to: "/admin/categories", label: "categories", icon: FolderOpen },
  { to: "/admin/papers", label: "papers", icon: Files },
];
export default function AdminLayout({ admin, canManage, logout, children }) {
  const { copy } = useAdminCopy();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const dialog = useRef(null);
  const menuButton = useRef(null);
  const current =
    navigation.find((item) => item.to === location.pathname) || navigation[0];
  useEffect(() => {
    document.title = `Exam Guru | ${copy(current.label)}`;
  });
  useEffect(() => {
    dialog.current?.close();
  }, [location.pathname, location.search]);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const close = () => {
      if (media.matches) dialog.current?.close();
    };
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, []);
  const sidebar = (mobile = false) => (
    <>
      <div className="workspace-brand">
        <Brand />
        {mobile ? (
          <button
            className="icon-button"
            aria-label={copy("closeMenu")}
            onClick={() => dialog.current.close()}
          >
            <X size={20} />
          </button>
        ) : (
          <button
            className="icon-button sidebar-toggle"
            aria-label={copy(collapsed ? "expand" : "collapse")}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
        )}
      </div>
      <nav className="workspace-navigation" aria-label={copy("workspace")}>
        <p className="navigation-group">{copy("overview")}</p>
        {navigation
          .filter((_, index) => index === 0 || canManage)
          .map(({ to, label, icon: Icon }, index) => (
            <div key={to}>
              {index === 1 && (
                <p className="navigation-group">{copy("management")}</p>
              )}
              <NavLink to={to} end title={copy(label)}>
                <Icon size={20} />
                <span>{copy(label)}</span>
              </NavLink>
            </div>
          ))}
      </nav>
      <div className="sidebar-bottom">
        <Link to="/" title={copy("viewSite")}>
          <ExternalLink size={19} />
          <span>{copy("viewSite")}</span>
        </Link>
        <div className="sidebar-account">
          <span className="avatar">{admin.name.slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>{admin.name}</strong>
            <small>{admin.role.replaceAll("_", " ")}</small>
          </div>
        </div>
      </div>
    </>
  );
  return (
    <div className={`workspace-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <a className="skip-link" href="#admin-main">
        Skip to content
      </a>
      <aside className="workspace-sidebar">{sidebar()}</aside>
      <dialog
        ref={dialog}
        className="workspace-drawer"
        aria-label={copy("workspace")}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onClose={() => menuButton.current?.focus()}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls = [
            ...event.currentTarget.querySelectorAll(
              'a[href], button:not(:disabled), [tabindex="0"]',
            ),
          ].filter((element) => element.getClientRects().length);
          const first = controls[0];
          const last = controls.at(-1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className="workspace-drawer-content">{sidebar(true)}</div>
      </dialog>
      <div className="workspace-body">
        <header className="workspace-header">
          <button
            ref={menuButton}
            className="icon-button mobile-menu"
            aria-label={copy("openMenu")}
            aria-haspopup="dialog"
            onClick={() => dialog.current.showModal()}
          >
            <Menu size={22} />
          </button>
          <div className="workspace-breadcrumb">
            <Link to="/admin">{copy("breadcrumbHome")}</Link>
            <span>/</span>
            <strong>{copy(current.label)}</strong>
          </div>
          <div className="workspace-header-actions">
            <Language />
            <Button
              variant="secondary"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut size={16} />
              <span>
                {copy("account") === "Account" ? "Sign out" : "ඉවත් වන්න"}
              </span>
            </Button>
          </div>
        </header>
        <main
          id="admin-main"
          className="workspace-content"
          key={location.pathname}
        >
          {logout.isError && (
            <p className="error-box" role="alert">
              {errorMessage(logout.error)}
            </p>
          )}
          {children}
        </main>
        <footer className="workspace-footer">
          Exam Guru<span>{copy("workspace")}</span>
        </footer>
      </div>
    </div>
  );
}
