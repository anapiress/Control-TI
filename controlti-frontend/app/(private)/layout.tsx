"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/sidebar";

type StoredUser = {
  name?: string;
  email?: string;
  role?: string;
};

const routeTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/equipments": "Equipamentos",
  "/equipments/new": "Novo equipamento",
  "/movements": "Movimentações",
  "/users": "Usuários",
  "/users/new": "Novo usuário",
};

function getPageTitle(pathname: string) {
  if (routeTitles[pathname]) {
    return routeTitles[pathname];
  }

  if (pathname.startsWith("/equipments/") && pathname.endsWith("/edit")) {
    return "Editar equipamento";
  }

  if (pathname.startsWith("/equipments/")) {
    return "Detalhes do equipamento";
  }

  return "Painel Control TI";
}

function getShortName(name?: string) {
  if (!name) {
    return "equipe";
  }

  return name.split(" ").filter(Boolean)[0] ?? name;
}

function getRoleLabel(role?: string) {
  return role === "admin" ? "Administrador" : "Operador";
}

export default function PrivateLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const [authStatus, setAuthStatus] = useState<
    "checking" | "authorized" | "unauthorized"
  >("checking");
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

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const token = localStorage.getItem("token");

      setAuthStatus(token ? "authorized" : "unauthorized");
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (authStatus === "unauthorized") {
      router.replace("/login");
    }
  }, [authStatus, router]);

  if (authStatus !== "authorized") {
    return null;
  }

  return (
    <div className="app-background">
      <div className="app-shell">
        <Sidebar />

        <div className="app-content">
          <div className="workspace-topbar">
            <div>
              <p className="workspace-kicker">{getPageTitle(pathname)}</p>
              <h2 className="workspace-title">
                Olá, {getShortName(currentUser?.name)}
              </h2>
              <p className="workspace-copy">
                Sua sessão está pronta para acompanhar o inventário sem perder o
                contexto.
              </p>
            </div>

            <div className="workspace-user-card">
              <span className="workspace-user-label">
                {getRoleLabel(currentUser?.role)}
              </span>
              <strong className="workspace-user-name">
                {currentUser?.name ?? "Equipe Control TI"}
              </strong>
              <span className="workspace-user-email">
                {currentUser?.email ?? "controle interno"}
              </span>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
