"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { api } from "@/services/api";

type ErrorResponse = {
  message?: string;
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

export default function EditEquipmentPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [form, setForm] = useState({
    name: "",
    category: "",
    brand: "",
    model: "",
    serialNumber: "",
    assetTag: "",
    quantity: 0,
    location: "",
    status: "disponivel",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "quantity" ? Number(value) : value,
    }));
  }

  useEffect(() => {
    async function fetchEquipment() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await api.get(`/equipments/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = response.data;

        setForm({
          name: data.name || "",
          category: data.category || "",
          brand: data.brand || "",
          model: data.model || "",
          serialNumber: data.serialNumber || "",
          assetTag: data.assetTag || "",
          quantity: data.quantity || 0,
          location: data.location || "",
          status: data.status || "disponivel",
        });
      } catch {
        router.push("/equipments");
      } finally {
        setLoading(false);
      }
    }

    fetchEquipment();
  }, [id, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSaving(true);

    const token = localStorage.getItem("token");

    try {
      await api.put(`/equipments/${id}`, form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      router.push("/equipments");
    } catch (error) {
      setErrorMessage(
        isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message || "Erro ao atualizar equipamento"
          : "Erro ao atualizar equipamento",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="page-shell panel panel-pad">Carregando...</p>;
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="page-kicker">Edição</p>
          <h1 className="page-title">Editar Equipamento</h1>
          <p className="page-description">
            Atualize os dados do item, localização e situação atual.
          </p>
        </div>
      </header>

      <section className="panel panel-pad max-w-3xl">
        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <label htmlFor="name" className="field-label">
              Nome
            </label>
            <input
              id="name"
              name="name"
              value={form.name}
              placeholder="Nome"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="category" className="field-label">
              Categoria
            </label>
            <input
              id="category"
              name="category"
              value={form.category}
              placeholder="Categoria"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="brand" className="field-label">
              Marca
            </label>
            <input
              id="brand"
              name="brand"
              value={form.brand}
              placeholder="Marca"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="model" className="field-label">
              Modelo
            </label>
            <input
              id="model"
              name="model"
              value={form.model}
              placeholder="Modelo"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="serialNumber" className="field-label">
              Número de série
            </label>
            <input
              id="serialNumber"
              name="serialNumber"
              value={form.serialNumber}
              placeholder="Serial"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="assetTag" className="field-label">
              Patrimônio
            </label>
            <input
              id="assetTag"
              name="assetTag"
              value={form.assetTag}
              placeholder="Patrimônio"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="quantity" className="field-label">
              Quantidade
            </label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              value={form.quantity}
              placeholder="Quantidade"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="location" className="field-label">
              Localização
            </label>
            <input
              id="location"
              name="location"
              value={form.location}
              placeholder="Localização"
              className="input"
              onChange={handleChange}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="status" className="field-label">
              Status
            </label>
            <select
              id="status"
              name="status"
              value={form.status}
              className="input"
              onChange={handleChange}
            >
              <option value="disponivel">Disponível</option>
              <option value="em_uso">Em uso</option>
              <option value="manutencao">Manutenção</option>
              <option value="descartado">Descartado</option>
            </select>
          </div>

          {errorMessage && (
            <p className="error-message md:col-span-2">{errorMessage}</p>
          )}

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              type="button"
              onClick={() => router.push("/equipments")}
              className="btn btn-secondary"
            >
              <ArrowLeftIcon />
              Cancelar
            </button>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <SaveIcon />
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
