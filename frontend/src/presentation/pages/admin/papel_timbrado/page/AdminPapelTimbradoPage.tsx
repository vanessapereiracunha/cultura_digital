import { useEffect, useMemo, useState } from "react";
import { AdminSidebar } from "../../components/AdminSidebar";
import { useMunicipalities } from "../../../../hooks/useMunicipalities";
import { backendRequest, backendUpload } from "../../../../../infrastructure/http/backendApiClient";
import { supabaseClient } from "../../../../../infrastructure/http/supabaseClient";
import Modal from "../../../../components/overlay/Modal";
import { emitFriendlyError, normalizeErrorMessage } from "../../../../utils/friendlyErrorBus";

type MunicipalityAsset = {
  exists: boolean;
  municipalityId: string;
  filename?: string;
  url?: string;
};

type MunicipalityAssetsStatus = {
  municipalityId: string;
  hasLetterhead: boolean;
};

type UploadResult = {
  uploaded: boolean;
  municipalityId: string;
  filename: string;
  url: string;
  size: number;
};

export default function AdminPapelTimbradoPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: municipalities = [], isLoading } = useMunicipalities();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedMunicipalityId, setSelectedMunicipalityId] = useState<string>("");
  const [letterhead, setLetterhead] = useState<MunicipalityAsset | null>(null);
  const [letterheadFile, setLetterheadFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [assetsStatus, setAssetsStatus] = useState<MunicipalityAssetsStatus[]>([]);

  const municipalityOptions = useMemo(() => {
    return municipalities.map((m) => ({
      id: m.id,
      label: `${m.name} - ${m.state}`,
    }));
  }, [municipalities]);

  const assetsMap = useMemo(() => {
    return new Map(assetsStatus.map((entry) => [entry.municipalityId, entry]));
  }, [assetsStatus]);

  const displayedMunicipalities = useMemo(() => {
    if (municipalityOptions.length > 0) return municipalityOptions;
    return assetsStatus.map((entry) => ({ id: entry.municipalityId, label: entry.municipalityId }));
  }, [assetsStatus, municipalityOptions]);

  const registeredMunicipalities = useMemo(() => {
    return displayedMunicipalities.filter((m) => {
      const status = assetsMap.get(m.id);
      if (!status) return false;
      return status.hasLetterhead;
    });
  }, [assetsMap, displayedMunicipalities]);

  useEffect(() => {
    let active = true;
    const loadAssetsStatus = async () => {
      try {
        const data = await backendRequest<MunicipalityAssetsStatus[]>("/municipalities/assets");
        if (!active) return;
        setAssetsStatus(data);
      } catch (err) {
        if (!active) return;
        setAssetsStatus([]);
        emitFriendlyError({
          title: "Ops! Houve um erro...",
          message: normalizeErrorMessage(err, "O sistema está temporariamente fora do ar. Tente novamente em alguns minutos."),
        });
      }
    };

    void loadAssetsStatus();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMunicipalityId && displayedMunicipalities.length > 0) {
      setSelectedMunicipalityId(displayedMunicipalities[0].id);
    }
  }, [displayedMunicipalities, selectedMunicipalityId]);

  useEffect(() => {
    if (!selectedMunicipalityId) {
      setLetterhead(null);
      return;
    }

    let active = true;
    const load = async () => {
      try {
        const letterheadData = await backendRequest<MunicipalityAsset>(`/municipalities/${selectedMunicipalityId}/letterhead`);
        if (!active) return;
        setLetterhead(letterheadData);
      } catch (err) {
        if (!active) return;
        emitFriendlyError({
          title: "Ops! Houve um erro...",
          message: normalizeErrorMessage(err, "O sistema está temporariamente fora do ar. Tente novamente em alguns minutos."),
        });
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [selectedMunicipalityId]);

  const handleUpload = async () => {
    const file = letterheadFile;
    if (!file || !selectedMunicipalityId) {
      return;
    }

    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await backendUpload<UploadResult>(
        `/municipalities/${selectedMunicipalityId}/letterhead`,
        formData,
        { method: "POST" },
      );

      const refreshed = await backendRequest<MunicipalityAsset>(
        `/municipalities/${selectedMunicipalityId}/letterhead`,
      );

      setLetterhead(refreshed);
      setLetterheadFile(null);

      try {
        const updatedStatus = await backendRequest<MunicipalityAssetsStatus[]>("/municipalities/assets");
        setAssetsStatus(updatedStatus);
      } catch {
        // ignore
      }

      emitFriendlyError({
        title: "Upload concluído",
        message: `Arquivo enviado: ${result.filename}`,
      });
    } catch (err) {
      emitFriendlyError({
        title: "Ops! Houve um erro...",
        message: normalizeErrorMessage(err, "O sistema está temporariamente fora do ar. Tente novamente em alguns minutos."),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleViewLetterhead = async (municipalityId: string) => {
    if (!municipalityId) return;
    try {
      const data = await backendRequest<MunicipalityAsset>(`/municipalities/${municipalityId}/letterhead`);
      if (!data.exists || !data.url) {
        emitFriendlyError({ title: "Sem papel timbrado", message: "Nenhum papel timbrado cadastrado para este município." });
        return;
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      emitFriendlyError({
        title: "Ops! Houve um erro...",
        message: normalizeErrorMessage(err, "O sistema está temporariamente fora do ar. Tente novamente em alguns minutos."),
      });
    }
  };

  const openPdfWithAuth = async (path: string) => {
    try {
      const value = import.meta.env.VITE_API_URL;
      if (typeof value !== "string" || !value.trim()) {
        throw new Error("API não configurada. Defina VITE_API_URL.");
      }
      const trimmed = value.trim().replace(/\/+$/, "");
      const baseUrl = trimmed.endsWith("/api/v1") ? trimmed : trimmed.endsWith("/api") ? `${trimmed}/v1` : `${trimmed}/api/v1`;

      const sessionResult = await supabaseClient.auth.getSession();
      const token = sessionResult.data.session?.access_token;
      if (!token) {
        throw new Error("Sessão expirada. Faça login novamente.");
      }

      const response = await fetch(`${baseUrl}${path}`, {
        method: "GET",
        cache: "no-store",
        credentials: "omit",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        referrerPolicy: "no-referrer",
      });

      if (!response.ok) {
        throw new Error(`Falha ao abrir PDF (${response.status})`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      emitFriendlyError({
        title: "Ops! Houve um erro...",
        message: normalizeErrorMessage(err, "O sistema está temporariamente fora do ar. Tente novamente em alguns minutos."),
      });
    }
  };

  const handleOpenModal = (municipalityId?: string) => {
    if (municipalityId) {
      setSelectedMunicipalityId(municipalityId);
    }
    setIsUploadModalOpen(true);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <AdminSidebar activeItem="papel_timbrado" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Abrir menu"
          >
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <span className="text-sm font-semibold text-deep-blue">IPAAGS Digital</span>
        </header>

        <main className="flex-1 overflow-y-auto bg-background-light p-6 md:p-10">
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 flex flex-col justify-between gap-6 md:mb-10 xl:flex-row xl:items-end">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-deep-blue md:text-4xl">Papel timbrado</h1>
                <p className="mt-1 max-w-2xl text-slate-500">
                  Configure o papel timbrado por município.
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleOpenModal()}
                  disabled={isSaving}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-deep-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  Upload de papel timbrado
                </button>
              </div>
            </header>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-deep-blue">
                    Municípios com cadastro ({registeredMunicipalities.length})
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">Lista de municípios que já têm papel timbrado cadastrado.</p>
                </div>
              </div>

              <div className="max-h-[55vh] overflow-y-auto rounded-lg border border-slate-200">
                {registeredMunicipalities.length === 0 ? (
                  <div className="p-4 text-sm text-slate-500">Nenhum município com cadastro encontrado.</div>
                ) : (
                  <table className="w-full border-collapse bg-white text-left text-sm">
                    <thead className="sticky top-0 bg-white">
                      <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-3">Município</th>
                        <th className="px-4 py-3">Arquivos</th>
                        <th className="px-4 py-3 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {registeredMunicipalities.map((m) => {
                        const status = assetsMap.get(m.id);
                        const hasLetterhead = Boolean(status?.hasLetterhead);

                        return (
                          <tr key={m.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-slate-700">{m.label}</td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-2">
                                {hasLetterhead ? (
                                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">Papel timbrado</span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleViewLetterhead(m.id)}
                                  disabled={!hasLetterhead || isSaving}
                                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  Visualizar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenModal(m.id)}
                                  disabled={isSaving}
                                  className="rounded-lg bg-deep-blue px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  Substituir
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>

      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => {
          if (isSaving) return;
          setIsUploadModalOpen(false);
        }}
        title="Upload de papel timbrado"
        size="md"
      >
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              PNG/JPG recomendado. O PDF aplica esse cabeçalho em todas as páginas.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">Município</label>
                {municipalityOptions.length > 0 ? (
                  <select
                    value={selectedMunicipalityId}
                    onChange={(e) => setSelectedMunicipalityId(e.target.value)}
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                    disabled={isLoading || isSaving}
                  >
                    {municipalityOptions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={selectedMunicipalityId}
                    onChange={(e) => setSelectedMunicipalityId(e.target.value)}
                    placeholder="Cole aqui o ID do município (UUID)"
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                    disabled={isSaving}
                  />
                )}
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-sm font-semibold text-slate-700">Status</p>
                <p className="text-sm text-slate-600">
                  <span className={letterhead?.exists ? "font-semibold text-emerald-700" : "font-semibold text-slate-500"}>
                    {letterhead?.exists ? "configurado" : "não configurado"}
                  </span>
                </p>
                {letterhead?.exists && letterhead.url ? (
                  <a className="text-sm font-medium text-deep-blue underline" href={letterhead.url} target="_blank" rel="noreferrer">
                    Ver arquivo atual
                  </a>
                ) : null}
                {selectedMunicipalityId ? (
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      className="text-left text-sm font-medium text-deep-blue underline"
                      onClick={() => void openPdfWithAuth(`/municipalities/${selectedMunicipalityId}/preview`)}
                      disabled={isSaving}
                    >
                      Preview (PDF)
                    </button>
                    <button
                      type="button"
                      className="text-left text-sm font-medium text-deep-blue underline"
                      onClick={() => void openPdfWithAuth(`/municipalities/letterhead-template`)}
                      disabled={isSaving}
                    >
                      Modelo de papel timbrado (PDF)
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">Arquivo</label>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg"
                  onChange={(e) => setLetterheadFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
                  disabled={!selectedMunicipalityId || isSaving}
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void handleUpload()}
              disabled={!letterheadFile || isSaving}
              className="inline-flex items-center justify-center rounded-lg bg-deep-blue px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Enviando..." : "Enviar papel timbrado"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
