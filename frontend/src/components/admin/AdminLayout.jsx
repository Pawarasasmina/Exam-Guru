import { useUiText } from "../../locales/ui";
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
  Activity,
  ChartNoAxesCombined,
  ListChecks,
  Image,
  Settings2,
  Users,
  History,
} from "lucide-react";
import { Brand, Language } from "../../pages/Public";
import { Button } from "../ui/Button";
import { useAdminCopy } from "../../locales/admin";
import { errorMessage } from "../../services/api";
import "./admin.css";
const navigation = [
  {
    to: "/admin",
    label: "dashboard",
    icon: LayoutDashboard,
    group: "overview",
  },
  {
    to: "/admin/analytics",
    label: "analytics",
    icon: ChartNoAxesCombined,
    group: "overview",
  },
  {
    to: "/admin/exam-types",
    label: "examTypes",
    icon: Layers3,
    group: "management",
  },
  {
    to: "/admin/categories",
    label: "categories",
    icon: FolderOpen,
    group: "management",
  },
  { to: "/admin/papers", label: "papers", icon: Files, group: "management" },
  {
    to: "/admin/question-bank",
    label: "questionBank",
    icon: ListChecks,
    all: true,
    group: "management",
  },
  {
    to: "/admin/attempts",
    label: "attempts",
    icon: Activity,
    group: "performance",
  },
  { to: "/admin/media", label: "media", icon: Image, group: "platform" },
  {
    to: "/admin/administrators",
    label: "administrators",
    icon: Users,
    superOnly: true,
    group: "platform",
  },
  {
    to: "/admin/settings",
    label: "settings",
    icon: Settings2,
    superOnly: true,
    group: "platform",
  },
  {
    to: "/admin/audit-logs",
    label: "auditLogs",
    icon: History,
    superOnly: true,
    group: "platform",
  },
];
export default function AdminLayout({ admin, canManage, logout, children }) {
  const ui = useUiText();
  const { copy } = useAdminCopy();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const dialog = useRef(null);
  const menuButton = useRef(null);
  const visibleNavigation = navigation.filter(
    (item, index) =>
      index === 0 ||
      item.all ||
      (item.superOnly ? admin.role === "super_admin" : canManage),
  );
  const current =
    navigation.find(
      (item) => item.to !== "/admin" && location.pathname.startsWith(item.to),
    ) || navigation[0];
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
        {visibleNavigation.map(({ to, label, icon: Icon, group }, index) => (
          <div key={to}>
            {index > 0 && group !== visibleNavigation[index - 1].group && (
              <p className="navigation-group">{copy(group)}</p>
            )}
            <NavLink to={to} end={to === "/admin"} title={copy(label)}>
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
        {ui("Skip to content")}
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
