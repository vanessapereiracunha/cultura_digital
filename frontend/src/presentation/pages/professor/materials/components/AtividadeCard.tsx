import { useState } from "react";
import { Button } from "../../../../components/forms/Button";
import FormError from "../../../../components/forms/FormError";
import ConfirmModal from "../../../../components/common/ConfirmModal";
import type { ActivityContent, ActivityQuestion, AtividadeAvaliativa, MaterialStatus } from "../../../../../domain/entities/materials";
import { downloadActivity } from "../../../../utils/backendMaterialDownload";

type AtividadeCardProps = {
  atividade: AtividadeAvaliativa | null;
  unitName: string;
  onCreate: () => Promise<unknown>;
  onSave: (content: ActivityContent) => Promise<unknown>;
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

function copyQuestion(question: ActivityQuestion): ActivityQuestion {
  return {
    enunciado: question.enunciado,
    alternativas: [...question.alternativas],
    correta: question.correta,
  };
}

function getAlternativeLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

export function AtividadeCard({
  atividade,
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
}: AtividadeCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localContent, setLocalContent] = useState<ActivityContent | null>(null);
  const isBusy = isCreating || isSaving || isDeleting || isUpdatingStatus;
  const isGenerationDisabled = isCreating || isAnyJobProcessing;

  const createdAt = atividade?.dataGeracao
    ? new Date(atividade.dataGeracao).toLocaleString("pt-BR")
    : "";

  const startEdit = () => {
    if (!atividade) return;
    setError(null);
    setLocalContent({
      ...atividade.conteudo,
      bnccSkills: [...atividade.conteudo.bnccSkills],
      questions: atividade.conteudo.questions.map(copyQuestion),
    });
    setIsEditing(true);
  };

  const handleCreate = async () => {
    try {
      setError(null);
      await onCreate();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Erro ao criar atividade avaliativa.");
    }
  };

  const handleSave = async () => {
    if (!localContent) return;

    try {
      setError(null);
      await onSave({
        ...localContent,
        bnccSkills: cleanLines(localContent.bnccSkills),
      });
      setIsEditing(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Erro ao salvar atividade avaliativa.");
    }
  };

  const handleDelete = async () => {
    try {
      setError(null);
      await onDelete();
      setConfirmDelete(false);
      setIsEditing(false);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Erro ao excluir atividade avaliativa.");
    }
  };

  const handleStatus = async (status: MaterialStatus) => {
    try {
      setError(null);
      await onStatusChange(status);
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Erro ao atualizar status da atividade.");
    }
  };

  const handleDownload = async () => {
    if (!atividade) {
      return;
    }

    try {
      setError(null);
      await downloadActivity(atividade.id);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Erro ao preparar exportação da atividade.");
    }
  };

  const addQuestion = () => {
    if (!localContent) return;
    const newQuestion: ActivityQuestion = {
      enunciado: "",
      alternativas: ["Alternativa A", "Alternativa B", "Alternativa C", "Alternativa D"],
      correta: "Alternativa A",
    };
    setLocalContent({ ...localContent, questions: [...localContent.questions, newQuestion] });
  };

  const updateQuestion = (index: number, question: ActivityQuestion) => {
    if (!localContent) return;
    const questions = localContent.questions.map((item, itemIndex) => (itemIndex === index ? question : item));
    setLocalContent({ ...localContent, questions });
  };

  const removeQuestion = (index: number) => {
    if (!localContent) return;
    const questions = localContent.questions.filter((_, itemIndex) => itemIndex !== index);
    setLocalContent({ ...localContent, questions });
  };

  const statusLabel = atividade?.status === "concluida" ? "Concluído" : "Em andamento";
  const statusClass =
    atividade?.status === "concluida"
      ? "bg-emerald-100 text-emerald-700"
      : "bg-amber-100 text-amber-700";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {!atividade ? (
          <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-deep-blue">Atividade Avaliativa</h2>
              <p className="mt-1 text-sm text-slate-600">Crie questões e critérios de avaliação para acompanhar a aprendizagem.</p>
            </div>
            <div className="w-full sm:w-auto">
              <Button onClick={handleCreate} loading={isCreating} disabled={isGenerationDisabled} className="w-full sm:w-auto">
                Gerar atividade avaliativa
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-deep-blue">Atividade Avaliativa</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>{statusLabel}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">Crie questões e critérios de avaliação para acompanhar a aprendizagem.</p>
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

      {!atividade ? (
        <div className="mt-5">
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
            <p className="text-sm text-slate-600">Nenhuma atividade gerada para esta unidade.</p>
          </div>
        </div>
      ) : isEditing && localContent ? (
        <div className="mt-5 grid grid-cols-1 gap-4">
          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Título</span>
            <input
              value={localContent.title}
              onChange={(event) => setLocalContent({ ...localContent, title: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Objetivo</span>
            <textarea
              rows={3}
              value={localContent.objective}
              onChange={(event) => setLocalContent({ ...localContent, objective: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Conteúdo</span>
            <textarea
              rows={4}
              value={localContent.content}
              onChange={(event) => setLocalContent({ ...localContent, content: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Habilidades BNCC (uma por linha)</span>
            <textarea
              rows={3}
              value={joinLines(localContent.bnccSkills)}
              onChange={(event) => setLocalContent({ ...localContent, bnccSkills: splitLines(event.target.value) })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
            />
          </label>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Questões</h3>
              <Button size="sm" variant="outline" onClick={addQuestion}>Adicionar questão</Button>
            </div>

            {localContent.questions.length === 0 && (
              <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">Nenhuma questão adicionada.</p>
            )}

            {localContent.questions.map((question, index) => (
              <div key={`question-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Questão {index + 1}</p>
                  <button
                    type="button"
                    className="text-xs font-semibold text-red-600 hover:text-red-700"
                    onClick={() => removeQuestion(index)}
                  >
                    Remover
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={question.enunciado}
                  onChange={(event) => updateQuestion(index, { ...question, enunciado: event.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
                  placeholder="Enunciado"
                />

                <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                  {question.alternativas.map((alternative, altIndex) => (
                    <label key={`question-${index}-alt-${altIndex}`} className="space-y-1">
                      <span className="text-xs font-semibold text-slate-600">Alternativa {getAlternativeLabel(altIndex)}</span>
                      <input
                        value={alternative}
                        onChange={(event) => {
                          const previousAlternative = question.alternativas[altIndex] ?? "";
                          const nextAlternative = event.target.value;
                          const alternativas = question.alternativas.map((item, itemIndex) =>
                            itemIndex === altIndex ? nextAlternative : item,
                          );

                          const corretaAtualizada =
                            question.correta === previousAlternative
                              ? nextAlternative
                              : question.correta;

                          updateQuestion(index, { ...question, alternativas, correta: corretaAtualizada });
                        }}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
                        placeholder={`Digite a alternativa ${getAlternativeLabel(altIndex)}`}
                      />
                    </label>
                  ))}
                </div>

                <label className="mt-2 block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">Alternativa correta</span>
                  <select
                    value={question.correta || question.alternativas[0] || ""}
                    onChange={(event) => updateQuestion(index, { ...question, correta: event.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-deep-blue focus:ring-2 focus:ring-deep-blue/15"
                  >
                    {question.alternativas.map((alternative, altIndex) => (
                      <option key={`question-${index}-correct-${altIndex}`} value={alternative}>
                        {`${getAlternativeLabel(altIndex)}) ${alternative || "(sem texto)"}`}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-base font-semibold text-slate-900">{atividade.conteudo.title}</h3>
            <p className="mt-1 text-sm text-slate-600">Unidade: {unitName}</p>
            <p className="text-xs text-slate-500">Última atualização: {createdAt}</p>
          </div>

          <div className="space-y-2 text-sm text-slate-700">
            <p><span className="font-semibold">Objetivo:</span> {atividade.conteudo.objective || "Não informado"}</p>
            <p><span className="font-semibold">Conteúdo:</span> {atividade.conteudo.content || "Não informado"}</p>
            <div>
              <p><span className="font-semibold">Habilidades BNCC:</span></p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {atividade.conteudo.bnccSkills.length > 0
                  ? atividade.conteudo.bnccSkills.map((item) => <li key={item}>{item}</li>)
                  : <li>Não informado</li>}
              </ul>
            </div>
          </div>

          {atividade.conteudo.questions.length > 0 && (
            <div className="space-y-2 rounded-lg border border-slate-200 p-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Questões</h4>
              {atividade.conteudo.questions.map((question, index) => (
                <div key={`display-question-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                  <p className="font-medium">{index + 1}. {question.enunciado}</p>
                  {question.alternativas.length > 0 ? (
                    <div className="mt-2 space-y-2">
                      {question.alternativas.map((alternative, altIndex) => {
                        const isCorrect = Boolean(question.correta) && alternative === question.correta;

                        return (
                          <div
                            key={`display-question-${index}-alt-${altIndex}`}
                            className={`rounded-md border px-3 py-2 text-xs ${
                              isCorrect
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : "border-slate-200 bg-white text-slate-700"
                            }`}
                          >
                            <span className="font-semibold">{getAlternativeLabel(altIndex)})</span> {alternative || "(sem texto)"}
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <Button
              variant={atividade.status === "andamento" ? "primary" : "outline"}
              size="sm"
              onClick={() => handleStatus("andamento")}
              loading={isUpdatingStatus && atividade.status !== "andamento"}
              disabled={isStatusActionsLocked}
              className="w-full sm:w-auto"
            >
              Em andamento
            </Button>
            <Button
              variant={atividade.status === "concluida" ? "primary" : "outline"}
              size="sm"
              onClick={() => handleStatus("concluida")}
              loading={isUpdatingStatus && atividade.status !== "concluida"}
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
        title="Excluir atividade avaliativa"
        message="Deseja remover a atividade avaliativa desta unidade? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        isLoading={isDeleting}
      />
    </article>
  );
}