"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { api } from "@/services/api";

type LoginErrorResponse = {
  message?: string;
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      router.push("/dashboard");
    } catch (error) {
      if (isAxiosError<LoginErrorResponse>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Erro ao fazer login");
        return;
      }

      setErrorMessage("Erro ao fazer login");
    }
  }

  return (
    <main className="login-page">
      <section className="login-shell">
        <div className="login-showcase">
          <span className="login-chip">Control TI</span>

          <h1 className="login-showcase-title">
            Estoque de TI com cara de operação organizada.
          </h1>

          <p className="login-showcase-copy">
            Reúna inventário, movimentações e acessos em um painel mais claro,
            direto e pronto para a rotina da equipe.
          </p>

          <div className="login-showcase-grid" aria-hidden="true">
            <article className="login-showcase-card">
              <strong>Inventário vivo</strong>
              <span>
                Veja status, localização e patrimônio sem depender de planilhas.
              </span>
            </article>

            <article className="login-showcase-card">
              <strong>Fluxo rastreável</strong>
              <span>
                Registre entradas, saídas e devoluções com um histórico simples.
              </span>
            </article>

            <article className="login-showcase-card">
              <strong>Acesso controlado</strong>
              <span>
                Organize quem pode operar o sistema e manter os dados consistentes.
              </span>
            </article>
          </div>
        </div>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-mark">CT</div>
          <p className="login-kicker">Acesso seguro</p>

          <h2 id="login-title" className="login-title">
            Entrar no painel
          </h2>

          <p className="login-subtitle">
            Use suas credenciais para acompanhar estoque, movimentações e
            usuários em um único lugar.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@empresa.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Senha
              </label>
              <input
                id="password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
              />
            </div>

            {errorMessage && <p className="error-message">{errorMessage}</p>}

            <button type="submit" className="btn btn-primary w-full">
              Entrar no sistema
            </button>
          </form>

          <p className="login-footer-note">
            Ambiente interno para controle de equipamentos, usuários e
            movimentações do setor.
          </p>
        </section>
      </section>
    </main>
  );
}
