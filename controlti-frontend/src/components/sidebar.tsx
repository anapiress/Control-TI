"use client";

import Image from "next/image";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type IconName = "dashboard" | "equipment" | "movement" | "users" | "logout";

type StoredUser = {
  name?: string;
  email?: string;
  role?: string;
};

const navItems: Array<{
  label: string;
  path: string;
  icon: IconName;
  match: (pathname: string) => boolean;
}> = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: "dashboard",
    match: (pathname) => pathname === "/dashboard",
  },
  {
    label: "Equipamentos",
    path: "/equipments",
    icon: "equipment",
    match: (pathname) => pathname.startsWith("/equipments"),
  },
  {
    label: "Movimentações",
    path: "/movements",
    icon: "movement",
    match: (pathname) => pathname.startsWith("/movements"),
  },
  {
    label: "Usuários",
    path: "/users",
    icon: "users",
    match: (pathname) => pathname.startsWith("/users"),
  },
];

function Icon({ name }: { name: IconName }) {
  const commonProps = {
    className: "icon",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 2,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
  };

  if (name === "dashboard") {
    return (
      <svg {...commonProps}>
        <path d="M4 13h6V4H4z" />
        <path d="M14 20h6V4h-6z" />
        <path d="M4 20h6v-3H4z" />
      </svg>
    );
  }

  if (name === "equipment") {
    return (
      <svg {...commonProps}>
        <path d="M5 6h14v9H5z" />
        <path d="M9 19h6" />
        <path d="M12 15v4" />
      </svg>
    );
  }

  if (name === "movement") {
    return (
      <svg {...commonProps}>
        <path d="M7 7h11l-3-3" />
        <path d="M17 17H6l3 3" />
        <path d="M18 7l-3 3" />
        <path d="M6 17l3-3" />
      </svg>
    );
  }

  if (name === "users") {
    return (
      <svg {...commonProps}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
        <path d="M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
      <path d="M21 19V5" />
    </svg>
  );
}

function getInitials(name?: string) {
  if (!name) {
    return "CT";
  }

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "CT";
}

function getRoleLabel(role?: string) {
  return role === "admin" ? "Administrador" : "Operador";
}

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [currentUser] = useState<StoredUser | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }

    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as StoredUser;
    } catch {
      return null;
    }
  });

  const visibleNavItems = navItems.filter((item) => {
    if (item.path === "/users") {
      return currentUser?.role === "admin";
    }

    return true;
  });

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }

  return (
    <aside className="sidebar-shell">
      <div className="brand">
        <div className="brand-head">
          <div className="brand-mark">
            <Image
              src="/control-ti-logo.png"
              alt="Logo Control TI"
              width={64}
              height={64}
              priority
            />
          </div>
          <div>
            <h1 className="brand-title">Control TI</h1>
            <p className="brand-subtitle">Gestão de estoque com foco em rotina.</p>
          </div>
        </div>

        <p className="sidebar-section-label">Módulos</p>
      </div>

      <nav className="sidebar-nav" aria-label="Navegação principal">
        {visibleNavItems.map((item) => {
          const active = item.match(pathname);

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => router.push(item.path)}
              className={`sidebar-nav-item ${active ? "is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-session-card">
          <div className="sidebar-session-head">
            <div className="sidebar-user-avatar">
              {getInitials(currentUser?.name)}
            </div>

            <div className="sidebar-session-copy">
              <p className="sidebar-user-label">Sessão ativa</p>
              <p className="sidebar-user-name">
                {currentUser?.name ?? "Equipe Control TI"}
              </p>
            </div>
          </div>

          <div className="sidebar-session-meta">
            <span className="sidebar-role-pill">
              {getRoleLabel(currentUser?.role)}
            </span>
            <span className="sidebar-online-dot" aria-hidden="true" />
          </div>

          <p className="sidebar-user-email">
            {currentUser?.email ?? "Inventário, movimentações e acessos em um único ambiente."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-nav-item sidebar-logout"
        >
          <Icon name="logout" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
