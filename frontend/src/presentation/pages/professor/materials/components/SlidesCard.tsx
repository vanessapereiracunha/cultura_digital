import { useState } from "react";
import { Button } from "../../../../components/forms/Button";
import FormError from "../../../../components/forms/FormError";
import ConfirmModal from "../../../../components/common/ConfirmModal";
import type { MaterialStatus, Slide } from "../../../../../domain/entities/materials";
import { downloadSlidesPdf, downloadSlidesPptx } from "../../../../utils/backendMaterialDownload";

type SlidesCardProps = {
  slides: Slide | null;
  unitName: string;
  onCreate: () => Promise<unknown>;
  onSave: (slide: Slide) => Promise<unknown>;
  onDelete: () => Promise<unknown>;
  onStatusChange: (status: MaterialStatus) => Promise<unknown>;
  isCreating: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  isUpdatingStatus: boolean;
  isStatusActionsLocked?: boolean;
  isAnyJobProcessing?: boolean;
};

export function SlidesCard({
  slides,
  unitName,
  onCreate,
  onSave,
  onDelete,
  onStatusChange,
  isCreating,
  isSaving,
  isDeleting,
  isUpdatingStatus,
  isStatusActionsLocked = false,
  isAnyJobProcessing = false,
}: SlidesCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localSlides, setLocalSlides] = useState<Slide | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const isBusy = isCreating || isSaving || isDeleting || isUpdatingStatus || isOpening || isAnyJobProcessing;

  const createdAt = slides?.dataGeracao
    ? new Date(slides.dataGeracao).toLocaleString("pt-BR")
    : "";

  const handleDownloadPdfAuthed = async () => {
    if (!slides?.id) {
      setError("Slides ainda não estão disponíveis para download.");
      return;
    }
    try {
      setError(null);
      await downloadSlidesPdf(slides.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao baixar PDF.");
    }
  };

  const handleDownloadPptxAuthed = async () => {
    if (!slides?.id) {
      setError("Slides ainda não estão disponíveis para download.");
      return;
    }
    try {
      setError(null);
      await downloadSlidesPptx(slides.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao baixar PPTX.");
    }
  };

  const handleCreate = async () => {
    try {
      setError(null);
      await onCreate();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Erro ao gerar slides.");
    }
  };

  const handleSave = async () => {
    if (!localSlides) return;

    try {
      setError(null);
      await onSave(localSlides);
      setIsEditing(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Erro ao salvar slides.");
    }
  };

  const handleDelete = async () => {
    try {
      setError(null);
      await onDelete();
      setConfirmDelete(false);
      setIsEditing(false);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Erro ao excluir slides.");
    }
  };

  const handleStatus = async (status: MaterialStatus) => {
    try {
      setError(null);
      await onStatusChange(status);
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Erro ao atualizar status dos slides.");
    }
  };

  const handleOpenSlides = async () => {
    if (!slides?.editUrl) {
      setError("Slides ainda não têm arquivo para abrir.");
      return;
    }

    const editUrl = slides.editUrl.trim();
    if (!/^https?:\/\//i.test(editUrl)) {
      setError("Link de slides inválido. O link precisa começar com http:// ou https://");
      return;
    }

    try {
      setError(null);
      setIsOpening(true);
      const w = window.open(editUrl, "_blank");
      if (!w) {
        throw new Error("Não foi possível abrir a janela de slides.");
      }
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : "Erro ao abrir slides.");
    } finally {
      setIsOpening(false);
    }
  };

  const isPendingJob = slides?.status === "andamento";
  const shouldShowGenerate = !slides || isPendingJob;

  const statusLabel =
    slides?.status === "concluida"
      ? "Concluído"
      : isCreating
      ? "Gerando..."
      : "Geração falhou";

  const statusClass =
    slides?.status === "concluida"
      ? "bg-emerald-100 text-emerald-700"
      : isCreating
      ? "bg-amber-100 text-amber-700 animate-pulse"
      : "bg-red-100 text-red-700";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {shouldShowGenerate ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-deep-blue">Slides</h2>
                {slides && (
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>
                    {statusLabel}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-600">Gere e abra slides da unidade.</p>
            </div>
            <div className="flex items-center gap-3">
              {slides && !isCreating && (
                <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)} disabled={isBusy}>Excluir</Button>
              )}
              <Button onClick={handleCreate} loading={isCreating}>
                {slides && !isCreating ? "Refazer slides" : "Gerar slides"}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-deep-blue">Slides</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>{statusLabel}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">Abra os slides gerados para esta unidade.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!isEditing ? (
                <>
                  <Button variant="outline" size="sm" onClick={handleOpenSlides} loading={isOpening} disabled={isBusy || !slides.editUrl}>
                    Abrir slides
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)} disabled={isBusy}>Excluir</Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(false)} disabled={isBusy}>Cancelar</Button>
                  <Button size="sm" onClick={handleSave} loading={isSaving}>Salvar</Button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {shouldShowGenerate ? (
        <div className="mt-5">
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
            <p className="text-sm text-slate-600">
              {isCreating
                ? "Aguarde enquanto a inteligência artificial trabalha no seu conteúdo..."
                : slides
                ? "A última tentativa de geração não terminou corretamente. Você pode excluir ou tentar refazer."
                : "Nenhum slide gerado para esta unidade."}
            </p>
          </div>
        </div>
      ) : isEditing && localSlides ? (
        <div className="mt-5 grid grid-cols-1 gap-4">
          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Título</span>
            <input
              value={localSlides.title ?? ""}
              onChange={(event) => setLocalSlides({ ...localSlides, title: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Link de edição</span>
            <input
              value={localSlides.editUrl ?? ""}
              onChange={(event) => setLocalSlides({ ...localSlides, editUrl: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
              placeholder="https://..."
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Link PDF</span>
            <input
              value={localSlides.pdfUrl ?? ""}
              onChange={(event) => setLocalSlides({ ...localSlides, pdfUrl: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
              placeholder="https://..."
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Link PPTX</span>
            <input
              value={localSlides.pptxUrl ?? ""}
              onChange={(event) => setLocalSlides({ ...localSlides, pptxUrl: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
              placeholder="https://..."
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">ID da Apresentação</span>
            <input
              value={localSlides.presentationId ?? ""}
              onChange={(event) => setLocalSlides({ ...localSlides, presentationId: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-base font-semibold text-slate-900">{slides.title || `Slides - ${unitName}`}</h3>
            <p className="mt-1 text-sm text-slate-600">Unidade: {unitName}</p>
            <p className="text-xs text-slate-500">Última atualização: {createdAt}</p>
          </div>

          <div className="grid grid-cols-1 gap-2 text-sm text-slate-700 md:grid-cols-2">
            <p>
              <span className="font-semibold">PDF:</span>{" "}
              <button type="button" onClick={handleDownloadPdfAuthed} className="text-deep-blue underline">
                Baixar
              </button>
            </p>
            <p>
              <span className="font-semibold">PPTX:</span>{" "}
              {slides.pptxUrl ? (
                <button type="button" onClick={handleDownloadPptxAuthed} className="text-deep-blue underline">
                  Baixar
                </button>
              ) : (
                "Não disponível"
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={slides.status === "andamento" ? "primary" : "outline"}
              size="sm"
              onClick={() => handleStatus("andamento")}
              loading={isUpdatingStatus && slides.status !== "andamento"}
              disabled={isStatusActionsLocked}
            >
              Em andamento
            </Button>
            <Button
              variant={slides.status === "concluida" ? "primary" : "outline"}
              size="sm"
              onClick={() => handleStatus("concluida")}
              loading={isUpdatingStatus && slides.status !== "concluida"}
              disabled={isStatusActionsLocked}
            >
              Concluído
            </Button>
          </div>
        </div>
      )}

      <FormError message={error ?? undefined} showInline={false} />

      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Excluir slides"
        message="Deseja remover os slides desta unidade? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        isLoading={isDeleting}
      />
    </article>
  );
}
