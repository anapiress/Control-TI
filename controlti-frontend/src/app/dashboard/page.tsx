"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/services/api";

type Summary = {
  totalEquipments: number;
  totalItemsAvailable: number;
  totalInUse: number;
  totalMaintenance: number;
  totalDiscarded: number;
};

const stats: Array<{
  key: keyof Summary;
  label: string;
  note: string;
  accent: string;
}> = [
  {
    key: "totalEquipments",
    label: "Equipamentos cadastrados",
    note: "Base principal do inventário",
    accent: "#0f766e",
  },
  {
    key: "totalItemsAvailable",
    label: "Itens disponíveis",
    note: "Prontos para alocação",
    accent: "#0891b2",
  },
  {
    key: "totalInUse",
    label: "Em uso",
    note: "Ativos alocados no momento",
    accent: "#2563eb",
  },
  {
    key: "totalMaintenance",
    label: "Em manutenção",
    note: "Demandam acompanhamento",
    accent: "#f59e0b",
  },
  {
    key: "totalDiscarded",
    label: "Descartados",
    note: "Itens fora de operação",
    accent: "#dc2626",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await api.get("/dashboard/summary", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setSummary(response.data);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [router]);

  if (loading) {
    return <p className="page-shell panel panel-pad">Carregando painel...</p>;
  }

  if (!summary) {
    return (
      <p className="page-shell panel panel-pad">
        Não foi possível carregar o resumo do estoque.
      </p>
    );
  }

  const operationalItems =
    summary.totalItemsAvailable + summary.totalInUse + summary.totalMaintenance;
  const availabilityRate =
    operationalItems === 0
      ? 0
      : Math.round((summary.totalItemsAvailable / operationalItems) * 100);
  const attentionItems =
    summary.totalMaintenance + summary.totalDiscarded;

  return (
    <main className="page-shell">
      <header className="page-header hero-banner">
        <div className="hero-copy">
          <p className="page-kicker">Operação</p>
          <h1 className="page-title">Painel do estoque</h1>
          <p className="page-description">
            Tenha uma leitura rápida do inventário e descubra onde o time precisa
            agir primeiro: disponibilidade, uso intenso ou itens pedindo
            manutenção.
          </p>

          <div className="hero-tags">
            <span className="hero-tag">
              Disponibilidade atual: {availabilityRate}%
            </span>
            <span className="hero-tag hero-tag-accent">
              {attentionItems} itens pedem atenção
            </span>
          </div>
        </div>

        <div className="hero-highlight" aria-label="Resumo principal">
          <div>
            <p className="hero-highlight-label">Ativos monitorados</p>
            <p className="hero-highlight-value">{summary.totalEquipments}</p>
          </div>

          <p className="hero-highlight-copy">
            Base consolidada para acompanhamento do parque de TI.
          </p>

          <div className="hero-meter" aria-hidden="true">
            <span
              className="hero-meter-bar"
              style={{
                width: `${Math.max(availabilityRate, 12)}%`,
              }}
            />
          </div>
        </div>
      </header>

      <section className="stat-grid" aria-label="Indicadores do estoque">
        {stats.map((stat) => (
          <article
            key={stat.key}
            className="stat-card"
            style={{ "--card-accent": stat.accent } as React.CSSProperties}
          >
            <p className="stat-label">{stat.label}</p>
            <h2 className="stat-value">{summary[stat.key]}</h2>
            <p className="stat-note">{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="hero-grid" aria-label="Contexto rápido do estoque">
        <article className="panel panel-pad hero-metric">
          <h2 className="section-title">Distribuição atual</h2>
          <p className="section-subtitle">
            Veja o equilíbrio entre disponibilidade, ativos em uso e itens em
            manutenção.
          </p>

          <div className="hero-split">
            <div className="hero-split-item">
              <p className="hero-metric-label">Disponíveis</p>
              <p className="hero-metric-value">{summary.totalItemsAvailable}</p>
            </div>

            <div className="hero-split-item">
              <p className="hero-metric-label">Em uso</p>
              <p className="hero-metric-value">{summary.totalInUse}</p>
            </div>

            <div className="hero-split-item">
              <p className="hero-metric-label">Em manutenção</p>
              <p className="hero-metric-value">{summary.totalMaintenance}</p>
            </div>
          </div>
        </article>

        <article className="panel panel-pad hero-metric hero-metric-accent">
          <h2 className="section-title">Pontos de atenção</h2>
          <p className="section-subtitle">
            Itens que exigem cuidado imediato para manter a operação fluida.
          </p>

          <div className="hero-alert-row">
            <div className="hero-split-item">
              <p className="hero-metric-label">Manutenção</p>
              <p className="hero-metric-value">{summary.totalMaintenance}</p>
            </div>

            <div className="hero-split-item">
              <p className="hero-metric-label">Descartados</p>
              <p className="hero-metric-value">{summary.totalDiscarded}</p>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
