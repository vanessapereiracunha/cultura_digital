import { useState } from "react";
import { Button } from "../../../../components/forms/Button";
import FormError from "../../../../components/forms/FormError";
import ConfirmModal from "../../../../components/common/ConfirmModal";
import type { LessonPlanContent, MaterialStatus, PlanoDeAula } from "../../../../../domain/entities/materials";
import { downloadPlan } from "../../../../utils/backendMaterialDownload";

type PlanoAulaCardProps = {
  plano: PlanoDeAula | null;
  unitName: string;
  onCreate: () => Promise<unknown>;
  onSave: (content: LessonPlanContent) => Promise<unknown>;
  onDelete: () => Promise<unknown>;
  onStatusChange: (status: MaterialStatus) => Promise<unknown>;
  isCreating: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  isUpdatingStatus: boolean;
  isStatusActionsLocked?: boolean;
  isAnyJobProcessing?: boolean;
};

function splitLines(value: string): string[] {
  return value.split("\n");
}

function joinLines(values: string[]): string {
  return values.join("\n");
}

function cleanLines(values: string[]): string[] {
  return values
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function PlanoAulaCard({
  plano,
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
}: PlanoAulaCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localContent, setLocalContent] = useState<LessonPlanContent | null>(null);

  const isBusy = isCreating || isSaving || isDeleting || isUpdatingStatus;
  const isGenerationDisabled = isCreating || isAnyJobProcessing;

  const createdAt = plano?.dataGeracao
    ? new Date(plano.dataGeracao).toLocaleString("pt-BR")
    : "";

  const startEdit = () => {
    if (!plano) return;
    setError(null);
    setLocalContent({ ...plano.conteudo });
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!localContent) return;

    try {
      setError(null);
      await onSave({
        ...localContent,
        objetivos: cleanLines(localContent.objetivos),
        conteudoProgramatico: cleanLines(localContent.conteudoProgramatico),
        estrategiasEnsino: cleanLines(localContent.estrategiasEnsino),
        bncc: cleanLines(localContent.bncc),
        recursos: cleanLines(localContent.recursos),
        referencias: cleanLines(localContent.referencias),
      });
      setIsEditing(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Erro ao salvar plano de aula.");
    }
  };

  const handleDelete = async () => {
    try {
      setError(null);
      await onDelete();
      setConfirmDelete(false);
      setIsEditing(false);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Erro ao excluir plano de aula.");
    }
  };

  const handleCreate = async () => {
    try {
      setError(null);
      await onCreate();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Erro ao criar plano de aula.");
    }
  };

  const handleStatus = async (status: MaterialStatus) => {
    try {
      setError(null);
      await onStatusChange(status);
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Erro ao atualizar status do plano de aula.");
    }
  };

  const handleDownload = async () => {
    if (!plano) {
      return;
    }

    try {
      setError(null);
      await downloadPlan(plano.id);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Erro ao preparar exportação do plano de aula.");
    }
  };

  const statusLabel = plano?.status === "concluida" ? "Concluído" : "Em andamento";
  const statusClass =
    plano?.status === "concluida"
      ? "bg-emerald-100 text-emerald-700"
      : "bg-amber-100 text-amber-700";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {!plano ? (
          <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-deep-blue">Plano de Aula</h2>
              <p className="mt-1 text-sm text-slate-600">Estruture objetivos, estratégias e referências pedagógicas da unidade.</p>
            </div>
            <div className="w-full sm:w-auto">
              <Button onClick={handleCreate} loading={isCreating} disabled={isGenerationDisabled} className="w-full sm:w-auto">
                Gerar plano de aula
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-deep-blue">Plano de Aula</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>{statusLabel}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">Estruture objetivos, estratégias e referências pedagógicas da unidade.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!isEditing ? (
                <>
                  <Button variant="outline" size="sm" onClick={handleDownload} disabled={isBusy}>PDF</Button>
                  <Button variant="outline" size="sm" onClick={startEdit} disabled={isBusy}>Editar</Button>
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

      {!plano ? (
        <div className="mt-5">
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
            <p className="text-sm text-slate-600">Nenhum plano gerado para esta unidade.</p>
          </div>
        </div>
      ) : isEditing && localContent ? (
        <div className="mt-5 grid grid-cols-1 gap-4">
          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Título</span>
            <input
              value={localContent.titulo}
              onChange={(event) => setLocalContent({ ...localContent, titulo: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-700">Duração</span>
              <input
                value={localContent.duracao}
                onChange={(event) => setLocalContent({ ...localContent, duracao: event.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-700">Série/Ano</span>
              <input
                value={localContent.serieAno}
                onChange={(event) => setLocalContent({ ...localContent, serieAno: event.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
              />
            </label>
          </div>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Objetivos (um por linha)</span>
            <textarea
              rows={4}
              value={joinLines(localContent.objetivos)}
              onChange={(event) => setLocalContent({ ...localContent, objetivos: splitLines(event.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Conteúdo Programático (um por linha)</span>
            <textarea
              rows={4}
              value={joinLines(localContent.conteudoProgramatico)}
              onChange={(event) => setLocalContent({ ...localContent, conteudoProgramatico: splitLines(event.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Estratégias de Ensino (uma por linha)</span>
            <textarea
              rows={4}
              value={joinLines(localContent.estrategiasEnsino)}
              onChange={(event) => setLocalContent({ ...localContent, estrategiasEnsino: splitLines(event.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">BNCC (um código por linha)</span>
            <textarea
              rows={3}
              value={joinLines(localContent.bncc)}
              onChange={(event) => setLocalContent({ ...localContent, bncc: splitLines(event.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Avaliação</span>
            <textarea
              rows={3}
              value={localContent.avaliacao}
              onChange={(event) => setLocalContent({ ...localContent, avaliacao: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Recursos (um por linha)</span>
            <textarea
              rows={3}
              value={joinLines(localContent.recursos)}
              onChange={(event) => setLocalContent({ ...localContent, recursos: splitLines(event.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Referências (uma por linha)</span>
            <textarea
              rows={3}
              value={joinLines(localContent.referencias)}
              onChange={(event) => setLocalContent({ ...localContent, referencias: splitLines(event.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-base font-semibold text-slate-900">{plano.conteudo.titulo}</h3>
            <p className="mt-1 text-sm text-slate-600">Duração: {plano.conteudo.duracao || "Não informado"}</p>
            <p className="mt-1 text-sm text-slate-600">Unidade: {unitName}</p>
            <p className="text-sm text-slate-600">Série/Ano: {plano.conteudo.serieAno || "Não informado"}</p>
            <p className="text-xs text-slate-500">Última atualização: {createdAt}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Objetivos</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {plano.conteudo.objetivos.length > 0 ? plano.conteudo.objetivos.map((item) => <li key={item}>{item}</li>) : <li>Não informado</li>}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Conteúdo Programático</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {plano.conteudo.conteudoProgramatico.length > 0
                  ? plano.conteudo.conteudoProgramatico.map((item) => <li key={item}>{item}</li>)
                  : <li>Não informado</li>}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Estratégias</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {plano.conteudo.estrategiasEnsino.length > 0 ? plano.conteudo.estrategiasEnsino.map((item) => <li key={item}>{item}</li>) : <li>Não informado</li>}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">BNCC</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {plano.conteudo.bncc.length > 0 ? plano.conteudo.bncc.map((item) => <li key={item}>{item}</li>) : <li>Não informado</li>}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Recursos</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {plano.conteudo.recursos.length > 0 ? plano.conteudo.recursos.map((item) => <li key={item}>{item}</li>) : <li>Não informado</li>}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Referências</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {plano.conteudo.referencias.length > 0 ? plano.conteudo.referencias.map((item) => <li key={item}>{item}</li>) : <li>Não informado</li>}
              </ul>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Avaliação</h4>
            <p className="mt-2 text-sm text-slate-700">{plano.conteudo.avaliacao || "Não informado"}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <Button
              variant={plano.status === "andamento" ? "primary" : "outline"}
              size="sm"
              onClick={() => handleStatus("andamento")}
              loading={isUpdatingStatus && plano.status !== "andamento"}
              disabled={isStatusActionsLocked}
              className="w-full sm:w-auto"
            >
              Em andamento
            </Button>
            <Button
              variant={plano.status === "concluida" ? "primary" : "outline"}
              size="sm"
              onClick={() => handleStatus("concluida")}
              loading={isUpdatingStatus && plano.status !== "concluida"}
              disabled={isStatusActionsLocked}
              className="w-full sm:w-auto"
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
        title="Excluir plano de aula"
        message="Deseja remover o plano de aula desta unidade? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        isLoading={isDeleting}
      />
    </article>
  );
}