"use client";

import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { api } from "@/services/api";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type StoredUser = {
  id?: number;
  role?: string;
};

type ErrorResponse = {
  message?: string;
};

function PlusIcon() {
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
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function TrashIcon() {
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
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

function getRoleMeta(role: string) {
  if (role === "admin") {
    return { label: "Admin", className: "role-admin" };
  }

  return { label: "Usuário", className: "role-user" };
}

function getCurrentUserId() {
  const storedUser = localStorage.getItem("user");

  if (!storedUser) {
    return null;
  }

  try {
    const parsed = JSON.parse(storedUser) as StoredUser;
    return parsed.id ?? null;
  } catch {
    return null;
  }
}

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<User | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchUsers() {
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
        setLoading(false);
        router.replace("/login");
        return;
      }

      if (currentUserRole !== "admin") {
        setLoading(false);
        router.replace("/dashboard");
        return;
      }

      try {
        const response = await api.get("/users", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUsers(response.data);
      } catch {
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, [router]);

  async function handleDeleteUser(user: User) {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setErrorMessage("");
    setDeletingUserId(user.id);

    try {
      await api.delete(`/users/${user.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsers((currentUsers) =>
        currentUsers.filter((currentUser) => currentUser.id !== user.id),
      );
      setPendingDeleteUser(null);

      if (getCurrentUserId() === user.id) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
      }
    } catch (error) {
      if (isAxiosError<ErrorResponse>(error)) {
        if (error.response?.status === 404) {
          setErrorMessage(
            "A API atual ainda não possui exclusão de usuários. Precisamos adicionar esse endpoint no backend.",
          );
          return;
        }

        setErrorMessage(
          error.response?.data?.message ?? "Não foi possível excluir o usuário.",
        );
      } else {
        setErrorMessage("Não foi possível excluir o usuário.");
      }
    } finally {
      setDeletingUserId((currentId) => (currentId === user.id ? null : currentId));
      setPendingDeleteUser(null);
    }
  }

  if (loading) {
    return <p className="page-shell panel panel-pad">Carregando usuários...</p>;
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="page-kicker">Acessos</p>
          <h1 className="page-title">Usuários</h1>
          <p className="page-description">
            Controle os perfis que podem acessar o painel do Control TI.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/users/new")}
          className="btn btn-primary"
        >
          <PlusIcon />
          Novo Usuário
        </button>
      </header>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <section className="table-shell" aria-label="Lista de usuários">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Perfil</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-state">Nenhum usuário encontrado.</div>
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const role = getRoleMeta(user.role);
                  const isDeleting = deletingUserId === user.id;

                  return (
                    <tr key={user.id}>
                      <td className="font-bold text-slate-900">{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`status-pill ${role.className}`}>
                          {role.label}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteUser(user)}
                          disabled={isDeleting}
                          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <TrashIcon />
                          {isDeleting ? "Excluindo..." : "Excluir"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDeleteUser)}
        title="Excluir usuário?"
        description={`Você está prestes a excluir ${
          pendingDeleteUser?.name ?? "este usuário"
        }. Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        loading={
          pendingDeleteUser ? deletingUserId === pendingDeleteUser.id : false
        }
        onCancel={() => setPendingDeleteUser(null)}
        onConfirm={() => {
          if (pendingDeleteUser) {
            void handleDeleteUser(pendingDeleteUser);
          }
        }}
      />
    </main>
  );
}
