"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { api } from "@/services/api";

type EquipmentForm = {
  name: string;
  category: string;
  brand: string;
  model: string;
  serialNumber: string;
  assetTag: string;
  quantity: number;
  location: string;
  status: string;
};

type EquipmentErrorResponse = {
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

export default function NewEquipmentPage() {
  const router = useRouter();

  const [form, setForm] = useState<EquipmentForm>({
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

  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
    setLoading(true);

    const token = localStorage.getItem("token");

    try {
      await api.post("/equipments", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      router.push("/equipments");
    } catch (error) {
      if (isAxiosError<EquipmentErrorResponse>(error)) {
        setErrorMessage(
          error.response?.data?.message ?? "Erro ao cadastrar equipamento",
        );
        return;
      }

      setErrorMessage("Erro ao cadastrar equipamento");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="page-kicker">Cadastro</p>
          <h1 className="page-title">Cadastrar Equipamento</h1>
          <p className="page-description">
            Adicione um novo item ao inventário com os dados patrimoniais.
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
              placeholder="Ex.: Notebook Dell"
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
              placeholder="Ex.: Notebook"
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
              Voltar
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              <SaveIcon />
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
