"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/services/api";

type StoredUser = {
  role?: string;
};

function ArrowLeftIcon() {
  return (
    <svg
      className="icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg
      className="icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2" />
      <path d="M17 21v-8H7v8" />
      <path d="M7 3v5h8" />
    </svg>
  );
}

export default function NewUserPage() {
  const router = useRouter();
  const [accessStatus] = useState<"authorized" | "unauthenticated" | "forbidden">(
    () => {
      if (typeof window === "undefined") {
        return "unauthenticated";
      }

      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      let currentUserRole: string | null = null;

      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser) as StoredUser;
          currentUserRole = parsed.role ?? null;
        } catch {
          currentUserRole = null;
        }
      }

      if (!token) {
        return "unauthenticated";
      }

      return currentUserRole === "admin" ? "authorized" : "forbidden";
    },
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });

  useEffect(() => {
    if (accessStatus === "unauthenticated") {
      router.replace("/login");
      return;
    }

    if (accessStatus === "forbidden") {
      router.replace("/dashboard");
    }
  }, [accessStatus, router]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const token = localStorage.getItem("token");

    await api.post("/auth/register", form, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    router.push("/users");
  }

  if (accessStatus !== "authorized") {
    return null;
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="page-kicker">Cadastro</p>
          <h1 className="page-title">Novo Usuário</h1>
          <p className="page-description">
            Crie uma conta para quem precisa acessar o painel.
          </p>
        </div>
      </header>

      <section className="panel panel-pad max-w-2xl">
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="md:col-span-2">
            <label htmlFor="name" className="field-label">
              Nome
            </label>
            <input
              id="name"
              name="name"
              placeholder="Nome completo"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="email" className="field-label">
              Email
            </label>
            <input
              id="email"
              name="email"
              placeholder="Email"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="password" className="field-label">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Senha"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="role" className="field-label">
              Perfil
            </label>
            <select
              id="role"
              name="role"
              className="input"
              onChange={handleChange}
            >
              <option value="user">Usuário</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              type="button"
              onClick={() => router.push("/users")}
              className="btn btn-secondary"
            >
              <ArrowLeftIcon />
              Voltar
            </button>

            <button type="submit" className="btn btn-primary">
              <SaveIcon />
              Criar usuário
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
