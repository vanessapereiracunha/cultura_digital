import { useState } from "react";
import Modal from "../../../../components/overlay/Modal";
import FormError from "../../../../components/forms/FormError";
import type { Municipality } from "../../../../../domain/entities";
import { Profile } from "../../../../../domain/enums/profile";
import type { CreateUserDTO, CreateUserResult } from "../../../../../application/ports/userPort";
import { DISCIPLINE_CATALOG } from "../../../../../shared/disciplineCatalog";
import { formatPhoneInput } from "../../../../../shared/phone";
import { groupMunicipalitiesForSelect } from "../../../../../shared/piauiMunicipalityMesorregion";

interface AdminCreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  municipalities: Municipality[];
  onCreateUser: (data: CreateUserDTO) => Promise<CreateUserResult>;
  isLoading?: boolean;
  title?: string;
  submitLabel?: string;
  defaultProfile?: CreateUserDTO["profile"];
  lockProfile?: boolean;
}

export function AdminCreateUserModal({
  isOpen,
  onClose,
  municipalities,
  onCreateUser,
  isLoading = false,
  title = "Novo Usuário",
  submitLabel = "Criar Usuário",
  defaultProfile = Profile.PROFESSOR,
  lockProfile = false,
}: AdminCreateUserModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [profile, setProfile] = useState<CreateUserDTO["profile"]>(defaultProfile);
  const [municipalityId, setMunicipalityId] = useState<string>("");
  const [schoolName, setSchoolName] = useState<string>("");
  const [address, setAddress] = useState("");
  const [authorizedDisciplines, setAuthorizedDisciplines] = useState<string[]>([]);

  const [error, setError] = useState("");
  const [result, setResult] = useState<CreateUserResult | null>(null);
  const groupedMunicipalities = groupMunicipalitiesForSelect(municipalities);
  const shouldShowSchoolName = profile === Profile.PROFESSOR;

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setProfile(defaultProfile);
    setMunicipalityId("");
    setSchoolName("");
    setAddress("");
    setAuthorizedDisciplines([]);
    setError("");
    setResult(null);
  };

  const toggleAuthorizedDiscipline = (discipline: string) => {
    setAuthorizedDisciplines((current) =>
      current.includes(discipline)
        ? current.filter((item) => item !== discipline)
        : [...current, discipline]
    );
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (isLoading) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Informe o nome completo.");
      return;
    }

    if (!trimmedEmail) {
      setError("Informe o email.");
      return;
    }

    if (!municipalityId) {
      setError("Selecione um município.");
      return;
    }

    if (profile === Profile.PROFESSOR && authorizedDisciplines.length === 0) {
      setError("Selecione ao menos uma disciplina autorizada para o professor.");
      return;
    }

    setError("");

    try {
      const created = await onCreateUser({
        name: trimmedName,
        email: trimmedEmail,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        profile,
        municipalityId,
        schoolName: shouldShowSchoolName ? schoolName.trim() || undefined : undefined,
        authorizedDisciplines: profile === Profile.PROFESSOR ? authorizedDisciplines : undefined,
      });
      setResult(created);
    } catch (e) {
      const raw = e instanceof Error ? e.message : String(e);
      const normalized = raw.toLowerCase();
      if (
        raw.includes("403") ||
        normalized.includes("user not allowed") ||
        normalized.includes("sem permissao") ||
        normalized.includes("sem permissão") ||
        normalized.includes("not allowed")
      ) {
        setError(
          "Sem permissão para cadastrar usuário. Esse cadastro precisa de backend com service_role no Supabase (ex.: Edge Function).",
        );
        return;
      }

      if (
        normalized.includes("functions fetch failed") ||
        normalized.includes("nao foi possivel conectar") ||
        normalized.includes("não foi possível conectar") ||
        normalized.includes("not found")
      ) {
        setError(
          "Edge Function de cadastro não encontrada ou indisponível. Faça deploy da função 'create-user' no Supabase e tente novamente.",
        );
        return;
      }

      setError(raw || "Erro ao criar usuário.");
    }
  };

  const handleCopyPassword = async () => {
    if (!result?.provisionalPassword) return;
    try {
      await navigator.clipboard.writeText(result.provisionalPassword);
    } catch {
      return;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} size="lg">
      {result ? (
        <div className="space-y-5">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-800">Usuário criado com sucesso</p>
            <p className="mt-1 text-sm text-emerald-700">
              Email: <span className="font-medium">{result.user.email}</span>
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Senha provisória</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 font-mono text-sm text-slate-800">
                {result.provisionalPassword}
              </div>
              <button
                type="button"
                onClick={handleCopyPassword}
                className="inline-flex items-center justify-center rounded-lg bg-deep-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90"
              >
                Copiar
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-deep-blue px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90"
            >
              Criar outro
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-bold text-deep-blue">Dados do Usuário</h3>

            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700">Nome Completo</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Digite o nome completo"
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700">Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@exemplo.com"
                  type="email"
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700">Telefone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                  placeholder="(00) 00000-0000"
                  inputMode="numeric"
                  maxLength={15}
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                />
              </div>

              {lockProfile ? null : (
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-slate-700">Perfil</label>
                  <select
                    value={profile}
                    onChange={(e) => {
                      const next = e.target.value as CreateUserDTO["profile"];
                      setProfile(next);
                      if (next !== Profile.PROFESSOR) {
                        setSchoolName("");
                      }
                    }}
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                  >
                    <option value={Profile.PROFESSOR}>Professor</option>
                    <option value={Profile.MANAGER}>Gestor</option>
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">Município</label>
                <select
                  value={municipalityId}
                  onChange={(e) => {
                    setMunicipalityId(e.target.value);
                    setSchoolName("");
                  }}
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                >
                  <option value="" disabled>
                    Selecione um município
                  </option>
                  {groupedMunicipalities.map((group) => (
                    <optgroup key={group.key} label={group.label}>
                      {group.items.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} - {m.state}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {shouldShowSchoolName ? (
                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Escola</label>
                  <input
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    disabled={!municipalityId}
                    placeholder={municipalityId ? "Digite o nome da escola" : "Selecione um município primeiro"}
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15 disabled:bg-slate-100"
                  />
                </div>
              ) : null}

              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">Endereço</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Digite o endereço completo"
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
                />
              </div>
            </div>
          </section>

          {profile === Profile.PROFESSOR ? (
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">Disciplinas deste professor</p>
                <p className="mt-1 text-xs text-slate-500">
                  O professor só poderá cadastrar disciplinas dentre as selecionadas abaixo.
                </p>
              </div>

              <div className="space-y-3">
                {DISCIPLINE_CATALOG.map((group) => (
                  <div key={group.label} className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{group.label}</p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {group.options.map((discipline) => {
                        const checked = authorizedDisciplines.includes(discipline);

                        return (
                          <label
                            key={discipline}
                            className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                              checked
                                ? "border-deep-blue bg-deep-blue/5 text-deep-blue"
                                : "border-slate-200 bg-white text-slate-700"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAuthorizedDiscipline(discipline)}
                              className="size-4 rounded border-slate-300 text-deep-blue focus:ring-deep-blue"
                            />
                            <span>{discipline}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <FormError message={error} />

          <div className="flex items-center justify-end gap-4 pt-2">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-deep-blue px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Criando..." : submitLabel}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
