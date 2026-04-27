"use client";

import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { api } from "@/services/api";

type Equipment = {
  id: number;
  name: string;
  category: string;
  brand: string;
  model: string;
  serialNumber: string | null;
  assetTag: string | null;
  quantity: number;
  location: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type Movement = {
  id: number;
  type: string;
  quantity: number;
  notes: string | null;
  createdAt: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
};

type ErrorResponse = {
  message?: string;
};

function getStatusMeta(status: string) {
  switch (status) {
    case "disponivel":
      return { label: "Disponível", className: "status-available" };
    case "em_uso":
      return { label: "Em uso", className: "status-use" };
    case "manutencao":
      return { label: "Manutenção", className: "status-maintenance" };
    case "descartado":
      return { label: "Descartado", className: "status-discarded" };
    default:
      return { label: status, className: "status-low" };
  }
}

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

function EditIcon() {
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
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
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

export default function EquipmentDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchEquipmentDetails() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const [equipmentResponse, movementsResponse] = await Promise.all([
          api.get(`/equipments/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          api.get(`/movements/equipment/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        setEquipment(equipmentResponse.data);
        setMovements(movementsResponse.data);
      } catch {
        router.push("/equipments");
      } finally {
        setLoading(false);
      }
    }

    fetchEquipmentDetails();
  }, [id, router]);

  async function handleDeleteEquipment() {
    if (!equipment) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setErrorMessage("");
    setDeleting(true);

    try {
      await api.delete(`/equipments/${equipment.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      router.replace("/equipments");
    } catch (error) {
      if (isAxiosError<ErrorResponse>(error)) {
        if (error.response?.status === 404) {
          setErrorMessage(
            "A API atual ainda não possui exclusão de equipamentos. Precisamos adicionar esse endpoint no backend.",
          );
          return;
        }

        setErrorMessage(
          error.response?.data?.message ??
            "Não foi possível excluir o equipamento.",
        );
      } else {
        setErrorMessage("Não foi possível excluir o equipamento.");
      }
    } finally {
      setDeleting(false);
      setConfirmDeleteOpen(false);
    }
  }

  if (loading) {
    return <p className="page-shell panel panel-pad">Carregando detalhes...</p>;
  }

  if (!equipment) {
    return (
      <p className="page-shell panel panel-pad">Equipamento não encontrado.</p>
    );
  }

  const status = getStatusMeta(equipment.status);
  const details = [
    { label: "Nome", value: equipment.name },
    { label: "Categoria", value: equipment.category },
    { label: "Marca", value: equipment.brand },
    { label: "Modelo", value: equipment.model },
    { label: "Número de série", value: equipment.serialNumber || "-" },
    { label: "Patrimônio", value: equipment.assetTag || "-" },
    { label: "Quantidade", value: String(equipment.quantity) },
    { label: "Localização", value: equipment.location },
    {
      label: "Última atualização",
      value: new Date(equipment.updatedAt).toLocaleString("pt-BR"),
    },
  ];

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="page-kicker">Detalhes</p>
          <h1 className="page-title">{equipment.name}</h1>
          <p className="page-description">
            Informações do equipamento e histórico recente de movimentações.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => router.push("/equipments")}
            className="btn btn-secondary"
          >
            <ArrowLeftIcon />
            Voltar
          </button>

          <button
            type="button"
            onClick={() => router.push(`/equipments/${equipment.id}/edit`)}
            className="btn btn-warning"
          >
            <EditIcon />
            Editar
          </button>

          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            disabled={deleting}
            className="btn btn-danger"
          >
            <TrashIcon />
            {deleting ? "Excluindo..." : "Excluir"}
          </button>
        </div>
      </header>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <section className="panel panel-pad mb-6" aria-label="Dados do equipamento">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="section-title">Ficha do equipamento</h2>
            <p className="section-subtitle">
              Dados de identificação e controle patrimonial.
            </p>
          </div>
          <span className={`status-pill ${status.className}`}>
            {status.label}
          </span>
        </div>

        <div className="detail-grid">
          {details.map((detail) => (
            <div key={detail.label} className="detail-item">
              <p className="detail-label">{detail.label}</p>
              <p className="detail-value">{detail.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="table-shell" aria-label="Histórico de movimentações">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="section-title">Histórico de movimentações</h2>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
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
                  <td colSpan={5}>
                    <div className="empty-state">
                      Nenhuma movimentação encontrada para este equipamento.
                    </div>
                  </td>
                </tr>
              ) : (
                movements.map((movement) => {
                  const movementType = getMovementMeta(movement.type);

                  return (
                    <tr key={movement.id}>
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

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Excluir equipamento?"
        description={`Você está prestes a excluir ${
          equipment.name
        }. Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        loading={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          void handleDeleteEquipment();
        }}
      />
    </main>
  );
}
