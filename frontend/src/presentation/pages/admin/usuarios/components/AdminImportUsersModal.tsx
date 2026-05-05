import { useMemo, useRef, useState } from "react";
import Modal from "../../../../components/overlay/Modal";
import FormError from "../../../../components/forms/FormError";
import PasswordStrengthIndicator from "../../../../components/forms/PasswordStrengthIndicator";
import type { Municipality } from "../../../../../domain/entities";
import { Profile } from "../../../../../domain/enums/profile";
import type { CreateUserDTO } from "../../../../../application/ports/userPort";
import { createTemplateCsv, normalizeMunicipalityMap, parseCsvContentWithReport } from "../utils/bulkUserImportUtils";
import { validatePasswordPolicy, PASSWORD_POLICY_HINT, PASSWORD_POLICY_RULES } from "../../../../../shared/security/passwordPolicy";

interface ImportResult {
  total: number;
  success: number;
  failed: Array<{ email: string; name: string; reason: string }>;
}

interface AdminImportUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
  municipalities: Municipality[];
  targetProfile: CreateUserDTO["profile"];
  onImportUsers: (users: CreateUserDTO[]) => Promise<ImportResult>;
}

function getImportTitle(profile: CreateUserDTO["profile"]) {
  if (profile === Profile.MANAGER) return "Importar Gestores";
  return "Importar Professores";
}

export function AdminImportUsersModal({
  isOpen,
  onClose,
  municipalities,
  targetProfile,
  onImportUsers,
}: AdminImportUsersModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [sharedProvisionalPassword, setSharedProvisionalPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const municipalityMap = useMemo(() => normalizeMunicipalityMap(municipalities), [municipalities]);

  const handleClose = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setSharedProvisionalPassword("");
    setShowPassword(false);
    setIsImporting(false);
    setError("");
    setResult(null);
    setProgress({ current: 0, total: 0 });
    onClose();
  };

  const handleDownloadTemplate = () => {
    const csv = createTemplateCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_importacao_usuarios.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = async () => {
    if (isImporting) return;
    if (!file) {
      setError("Selecione um arquivo CSV.");
      return;
    }

    if (!sharedProvisionalPassword.trim()) {
      setError("Informe a senha provisória para o lote importado.");
      return;
    }

    const provisionalPassword = sharedProvisionalPassword.trim();
    const passwordPolicyError = validatePasswordPolicy(provisionalPassword);
    if (passwordPolicyError) {
      setError(`Senha provisória inválida: ${passwordPolicyError}`);
      return;
    }

    setError("");
    setResult(null);
    setIsImporting(true);

    try {
      const content = await file.text();
      const parsedResult = parseCsvContentWithReport(content, municipalityMap);
      const parsed = parsedResult.rows.map((row) => ({
        ...row,
        profile: targetProfile,
        provisionalPassword,
      }));

      if (parsed.length === 0 && parsedResult.failed.length > 0) {
        setResult({
          total: parsedResult.failed.length,
          success: 0,
          failed: parsedResult.failed.map((f) => ({
            email: f.email,
            name: f.name,
            reason: f.reason,
          })),
        });
        return;
      }

      const BATCH_SIZE = 100;
      const totalBatches = Math.ceil(parsed.length / BATCH_SIZE);
      let allFailed: Array<{ email: string; name: string; reason: string }> = [...parsedResult.failed];
      let totalSuccess = 0;

      for (let i = 0; i < totalBatches; i++) {
        const start = i * BATCH_SIZE;
        const end = Math.min(start + BATCH_SIZE, parsed.length);
        const batch = parsed.slice(start, end);

        const batchReport = await onImportUsers(batch);
        totalSuccess += batchReport.success;
        allFailed = [...allFailed, ...batchReport.failed];

        setProgress({
          current: end,
          total: parsed.length,
        });
      }

      setResult({
        total: parsed.length + parsedResult.failed.length,
        success: totalSuccess,
        failed: allFailed,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao importar CSV.");
    } finally {
      setIsImporting(false);
      setProgress({ current: 0, total: 0 });
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={getImportTitle(targetProfile)} size="lg">
      <div className="space-y-6">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">Formato esperado (CSV):</p>
          <p className="mt-1 text-sm text-slate-600">nome, email, telefone, endereco, municipio, uf, disciplinas</p>
          {targetProfile === Profile.PROFESSOR ? (
            <p className="mt-1 text-xs text-slate-500">Use a coluna disciplinas com valores separados por pela barra reta, que é: |. Exemplo: Matemática|Ciências</p>
          ) : null}
          <button type="button" onClick={handleDownloadTemplate} className="mt-3 text-sm font-semibold text-primary hover:underline">
            Baixar template
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-700">Arquivo CSV</p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">
              Escolher arquivo
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onClick={(e) => {
                  e.currentTarget.value = "";
                }}
                onChange={(e) => {
                  const next = e.target.files?.[0] ?? null;
                  setFile(next);
                  setError("");
                  setResult(null);
                }}
              />
            </label>

            <p className="text-sm text-slate-600">{file ? file.name : "Nenhum arquivo escolhido"}</p>
          </div>
        </div>

        <div className="space-y-3">
          <label htmlFor="shared-provisional-password" className="text-sm font-semibold text-slate-700">
            Senha provisória única do lote
          </label>
          <div className="relative">
            <input
              id="shared-provisional-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={sharedProvisionalPassword}
              onChange={(e) => {
                setSharedProvisionalPassword(e.target.value);
                setError("");
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm text-slate-700"
              placeholder="Digite a senha provisória para todos os usuários"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transform text-slate-600 transition-colors hover:text-slate-900"
              title={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              <span className="material-symbols-outlined text-lg">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
          <PasswordStrengthIndicator password={sharedProvisionalPassword} />
          <p className="flex items-center gap-1 text-xs text-slate-500">
            <span className="material-symbols-outlined text-xs">info</span>
            {PASSWORD_POLICY_HINT}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-500">
            {PASSWORD_POLICY_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <p className="text-xs text-slate-500">
            Essa mesma senha será aplicada a todos os usuários importados neste CSV.
          </p>
        </div>

        <FormError message={error} />

        {isImporting && progress.total > 0 ? (
          <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-blue-800">Importando usuários...</p>
              <p className="text-sm font-semibold text-blue-600">
                {progress.current}/{progress.total}
              </p>
            </div>
            <div className="h-3 w-full rounded-full bg-blue-200 overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{
                  width: `${(progress.current / progress.total) * 100}%`,
                }}
              />
            </div>
            <p className="text-xs text-blue-700">
              {Math.round((progress.current / progress.total) * 100)}% concluído
            </p>
          </div>
        ) : null}

        {result ? (
          <div className="space-y-3">
            {result.failed.length ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-800">
                  Importação não concluída. Falhas: {result.success}/{result.total} criados, {result.failed.length} com erro
                </p>
                <ul className="mt-2 space-y-1 text-sm text-amber-800">
                  {result.failed.slice(0, 10).map((f) => (
                    <li key={`${f.email}-${f.name}`} className="flex flex-col">
                      <span className="font-semibold">
                        {f.name} ({f.email})
                      </span>
                      <span className="text-amber-700">{f.reason}</span>
                    </li>
                  ))}
                </ul>
                {result.failed.length > 10 ? <p className="mt-2 text-xs text-amber-700">Mostrando 10 de {result.failed.length} falhas.</p> : null}
              </div>
            ) : (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-emerald-800">
                  Importação concluída: {result.success}/{result.total} criados
                </p>
              </div>
            )}
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-4 pt-2">
          <button
            type="button"
            onClick={handleImport}
            disabled={isImporting}
            className="inline-flex flex-1 items-center justify-center rounded-lg bg-deep-blue px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isImporting ? "Importando..." : "Importar"}
          </button>
        </div>
      </div>
    </Modal>
  );
}