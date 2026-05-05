import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getGlobalMonthlyLimitUseCase, setGlobalMonthlyLimitUseCase } from "../../../../../di/container";
import type { MaterialCosts } from "../../../../../application/ports/usagePort";

interface CreditsConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreditsConfigModal({ isOpen, onClose }: CreditsConfigModalProps) {
  const queryClient = useQueryClient();
  const [globalLimitPerDiscipline, setGlobalLimitPerDiscipline] = useState(0);
  const [useCustomTypeLimits, setUseCustomTypeLimits] = useState(false);
  const [typeLimitsPerDiscipline, setTypeLimitsPerDiscipline] = useState<MaterialCosts>({
    unidade: 0,
    plano: 0,
    atividade: 0,
    slide: 0,
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const parseDigitsOnly = (rawValue: string): number => {
    const onlyDigits = rawValue.replace(/\D/g, "");
    return Number(onlyDigits || 0);
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    const loadGlobalConfig = async () => {
      setLoading(true);
      try {
        const config = await getGlobalMonthlyLimitUseCase.getGlobalLimit();
        setGlobalLimitPerDiscipline(config.globalQuantity);
        if (config.typeQuantities) {
          setUseCustomTypeLimits(true);
          setTypeLimitsPerDiscipline(config.typeQuantities);
        } else {
          setUseCustomTypeLimits(false);
          setTypeLimitsPerDiscipline({ unidade: 0, plano: 0, atividade: 0, slide: 0 });
        }
      } catch (error) {
        void error;
        setErrorMessage("Não foi possível carregar a configuração de créditos.");
      } finally {
        setLoading(false);
      }
    };

    void loadGlobalConfig();
  }, [isOpen]);

  const handleSaveGlobalLimit = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (globalLimitPerDiscipline < 0) {
      setErrorMessage("O limite global por disciplina não pode ser negativo.");
      return;
    }

    if (useCustomTypeLimits) {
      const limits = Object.values(typeLimitsPerDiscipline);
      if (limits.some((value) => value < 0)) {
        setErrorMessage("Os limites por tipo não podem ser negativos.");
        return;
      }

      const sum =
        typeLimitsPerDiscipline.unidade +
        typeLimitsPerDiscipline.plano +
        typeLimitsPerDiscipline.atividade +
        typeLimitsPerDiscipline.slide;

      if (sum > globalLimitPerDiscipline) {
        setErrorMessage("A soma dos limites por tipo não pode ultrapassar os créditos por disciplina.");
        return;
      }
    }

    setSaving(true);

    try {
      await setGlobalMonthlyLimitUseCase.setGlobalLimit(
        globalLimitPerDiscipline,
        useCustomTypeLimits ? typeLimitsPerDiscipline : undefined,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['user-usage'] }),
        queryClient.invalidateQueries({ queryKey: ['users'] }),
      ]);
      setSuccessMessage("Limite global por disciplina atualizado com sucesso.");
      onClose();
    } catch (error) {
      void error;
      setErrorMessage("Erro ao salvar configuração de créditos.");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 py-4 sm:items-center sm:p-4">
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-deep-blue">Configuração de Créditos</h2>
              <p className="mt-1 text-sm text-slate-500">
                Defina quantos créditos mensais cada disciplina autorizada adiciona ao professor.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
          {errorMessage ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          ) : null}

          {successMessage ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {successMessage}
            </div>
          ) : null}

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="text-center">
                <div className="relative mx-auto mb-3 h-10 w-10">
                  <div className="absolute h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
                </div>
                <p className="text-xs font-medium text-slate-500">Carregando configuração...</p>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-700">Regra atual</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  O limite mensal total do professor é calculado automaticamente como:
                </p>
                <p className="mt-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-deep-blue">
                  limite total = disciplinas autorizadas x créditos por disciplina
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="global-limit-per-discipline" className="text-sm font-semibold text-slate-700">
                  Créditos mensais por disciplina autorizada
                </label>
                <input
                  id="global-limit-per-discipline"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={globalLimitPerDiscipline}
                  onChange={(event) => setGlobalLimitPerDiscipline(parseDigitsOnly(event.target.value))}
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                />
                <p className="text-xs text-slate-500">
                  Exemplo: se o valor for 10 e o professor tiver 2 disciplinas autorizadas, o limite total dele será 20.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
                <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={useCustomTypeLimits}
                    onChange={(event) => setUseCustomTypeLimits(event.target.checked)}
                    className="size-4 rounded border-slate-300 text-deep-blue focus:ring-deep-blue"
                  />
                  Configurar limite por tipo de material por disciplina
                </label>

                {useCustomTypeLimits ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">Unidade</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={typeLimitsPerDiscipline.unidade}
                        onChange={(event) =>
                          setTypeLimitsPerDiscipline((prev) => ({
                            ...prev,
                            unidade: parseDigitsOnly(event.target.value),
                          }))
                        }
                        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">Plano</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={typeLimitsPerDiscipline.plano}
                        onChange={(event) =>
                          setTypeLimitsPerDiscipline((prev) => ({
                            ...prev,
                            plano: parseDigitsOnly(event.target.value),
                          }))
                        }
                        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">Atividade</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={typeLimitsPerDiscipline.atividade}
                        onChange={(event) =>
                          setTypeLimitsPerDiscipline((prev) => ({
                            ...prev,
                            atividade: parseDigitsOnly(event.target.value),
                          }))
                        }
                        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">Slide</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={typeLimitsPerDiscipline.slide}
                        onChange={(event) =>
                          setTypeLimitsPerDiscipline((prev) => ({
                            ...prev,
                            slide: parseDigitsOnly(event.target.value),
                          }))
                        }
                        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Com a opção desmarcada, o sistema distribui automaticamente os créditos mensais entre os tipos usando os custos de material.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:gap-4 sm:px-6">
          <button
            type="button"
            onClick={handleSaveGlobalLimit}
            disabled={loading || saving}
            className="inline-flex w-full items-center justify-center rounded-lg bg-deep-blue px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {saving ? (
              <span className="inline-flex items-center gap-2" aria-label="Carregando">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Salvando...
              </span>
            ) : (
              "Salvar"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
