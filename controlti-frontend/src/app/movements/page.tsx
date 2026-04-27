"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { api } from "@/services/api";

type Equipment = {
  id: number;
  name: string;
  category: string;
};

type Movement = {
  id: number;
  type: string;
  quantity: number;
  notes: string | null;
  createdAt: string;
  equipment: {
    id: number;
    name: string;
    category: string;
    brand: string;
    model: string;
  };
  user: {
    id: number;
    name: string;
    email: string;
  };
};

type ErrorResponse = {
  message?: string;
};

function getMovementMeta(type: string) {
  switch (type) {
    case "entrada":
      return { label: "Entrada", className: "status-entry" };
    case "saida":
      return { label: "Saída", className: "status-exit" };
    case "devolucao":
      return { label: "Devolução", className: "status-return" };
    case "manutencao":
      return { label: "Manutenção", className: "status-maintenance" };
    case "baixa":
      return { label: "Baixa", className: "status-discarded" };
    default:
      return { label: type, className: "status-low" };
  }
}

function RegisterIcon() {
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

export default function MovementsPage() {
  const router = useRouter();

  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [form, setForm] = useState({
    equipmentId: "",
    type: "entrada",
    quantity: 1,
    notes: "",
  });

  const fetchData = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const [equipmentsResponse, movementsResponse] = await Promise.all([
        api.get("/equipments", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        api.get("/movements", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      setEquipments(equipmentsResponse.data);
      setMovements(movementsResponse.data);
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    async function loadData() {
      await fetchData();
    }

    loadData();
  }, [fetchData]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "quantity" ? Number(value) : value,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);

    const token = localStorage.getItem("token");

    try {
      await api.post(
        "/movements",
        {
          equipmentId: Number(form.equipmentId),
          type: form.type,
          quantity: Number(form.quantity),
          notes: form.notes,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setForm({
        equipmentId: "",
        type: "entrada",
        quantity: 1,
        notes: "",
      });

      await fetchData();
    } catch (error) {
      if (isAxiosError<ErrorResponse>(error)) {
        setErrorMessage(
          error.response?.data?.message ?? "Erro ao registrar movimentação",
        );
      } else {
        setErrorMessage("Erro ao registrar movimentação");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="page-shell panel panel-pad">Carregando movimentações...</p>;
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="page-kicker">Estoque</p>
          <h1 className="page-title">Movimentações</h1>
          <p className="page-description">
            Registre entradas, saídas, devoluções e acompanhe o histórico do
            estoque.
          </p>
        </div>
      </header>

      <section className="panel panel-pad mb-6" aria-labelledby="movement-form">
        <div className="mb-5">
          <h2 id="movement-form" className="section-title">
            Registrar movimentação
          </h2>
          <p className="section-subtitle">
            Escolha o item e informe a quantidade movimentada.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <label htmlFor="equipmentId" className="field-label">
              Equipamento
            </label>
            <select
              id="equipmentId"
              name="equipmentId"
              value={form.equipmentId}
              onChange={handleChange}
              className="input"
              required
            >
              <option value="">Selecione um equipamento</option>
              {equipments.map((equipment) => (
                <option key={equipment.id} value={equipment.id}>
                  {equipment.name} - {equipment.category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="type" className="field-label">
              Tipo
            </label>
            <select
              id="type"
              name="type"
              value={form.type}
              onChange={handleChange}
              className="input"
            >
              <option value="entrada">Entrada</option>
              <option value="saida">Saída</option>
              <option value="devolucao">Devolução</option>
              <option value="manutencao">Manutenção</option>
              <option value="baixa">Baixa</option>
            </select>
          </div>

          <div>
            <label htmlFor="quantity" className="field-label">
              Quantidade
            </label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="1"
              value={form.quantity}
              onChange={handleChange}
              className="input"
              placeholder="Quantidade"
            />
          </div>

          <div>
            <label htmlFor="notes" className="field-label">
              Observações
            </label>
            <input
              id="notes"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              className="input"
              placeholder="Ex.: entregue ao setor financeiro"
            />
          </div>

          {errorMessage && (
            <p className="error-message md:col-span-2">{errorMessage}</p>
          )}

          <div className="md:col-span-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              <RegisterIcon />
              {submitting ? "Salvando..." : "Registrar movimentação"}
            </button>
          </div>
        </form>
      </section>

      <section className="table-shell" aria-label="Histórico de movimentações">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Equipamento</th>
                <th>Tipo</th>
                <th>Quantidade</th>
                <th>Observações</th>
                <th>Usuário</th>
                <th>Data</th>
              </tr>
            </thead>

            <tbody>
              {movements.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      Nenhuma movimentação registrada.
                    </div>
                  </td>
                </tr>
              ) : (
                movements.map((movement) => {
                  const movementType = getMovementMeta(movement.type);

                  return (
                    <tr key={movement.id}>
                      <td>{movement.equipment.name}</td>
                      <td>
                        <span
                          className={`status-pill ${movementType.className}`}
                        >
                          {movementType.label}
                        </span>
                      </td>
                      <td>{movement.quantity}</td>
                      <td>{movement.notes || "-"}</td>
                      <td>{movement.user.name}</td>
                      <td>
                        {new Date(movement.createdAt).toLocaleString("pt-BR")}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
