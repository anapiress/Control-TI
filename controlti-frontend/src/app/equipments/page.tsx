"use client";

import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

export default function EquipmentsPage() {
  const router = useRouter();
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingEquipmentId, setDeletingEquipmentId] = useState<number | null>(
    null,
  );
  const [pendingDeleteEquipment, setPendingDeleteEquipment] =
    useState<Equipment | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchEquipments() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await api.get("/equipments", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setEquipments(response.data);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    fetchEquipments();
  }, [router]);

  async function handleDeleteEquipment(equipment: Equipment) {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setErrorMessage("");
    setDeletingEquipmentId(equipment.id);

    try {
      await api.delete(`/equipments/${equipment.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setEquipments((currentEquipments) =>
        currentEquipments.filter(
          (currentEquipment) => currentEquipment.id !== equipment.id,
        ),
      );
      setPendingDeleteEquipment(null);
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
      setDeletingEquipmentId((currentId) =>
        currentId === equipment.id ? null : currentId,
      );
      setPendingDeleteEquipment(null);
    }
  }

  if (loading) {
    return <p className="page-shell panel panel-pad">Carregando equipamentos...</p>;
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="page-kicker">Inventário</p>
          <h1 className="page-title">Equipamentos</h1>
          <p className="page-description">
            Gerencie computadores, periféricos, ativos e itens de suporte.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/equipments/new")}
          className="btn btn-primary"
        >
          <PlusIcon />
          Novo Equipamento
        </button>
      </header>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <section className="table-shell" aria-label="Lista de equipamentos">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Categoria</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Patrimônio</th>
                <th>Quantidade</th>
                <th>Localização</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {equipments.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      Nenhum equipamento cadastrado.
                    </div>
                  </td>
                </tr>
              ) : (
                equipments.map((equipment) => {
                  const status = getStatusMeta(equipment.status);
                  const isDeleting = deletingEquipmentId === equipment.id;

                  return (
                    <tr key={equipment.id}>
                      <td>
                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/equipments/${equipment.id}`)
                          }
                          className="link-button"
                        >
                          {equipment.name}
                        </button>
                      </td>
                      <td>{equipment.category}</td>
                      <td>{equipment.brand}</td>
                      <td>{equipment.model}</td>
                      <td>{equipment.assetTag || "-"}</td>
                      <td>{equipment.quantity}</td>
                      <td>{equipment.location}</td>
                      <td>
                        <span className={`status-pill ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteEquipment(equipment)}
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
        open={Boolean(pendingDeleteEquipment)}
        title="Excluir equipamento?"
        description={`Você está prestes a excluir ${
          pendingDeleteEquipment?.name ?? "este equipamento"
        }. Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        loading={
          pendingDeleteEquipment
            ? deletingEquipmentId === pendingDeleteEquipment.id
            : false
        }
        onCancel={() => setPendingDeleteEquipment(null)}
        onConfirm={() => {
          if (pendingDeleteEquipment) {
            void handleDeleteEquipment(pendingDeleteEquipment);
          }
        }}
      />
    </main>
  );
}
