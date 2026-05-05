import { useCallback, useEffect, useState } from "react";
import Modal from "../../../../components/overlay/Modal";
import FormError from "../../../../components/forms/FormError";
import type { Municipality } from "../../../../../domain/entities";
import type { User } from "../../../../../domain/entities/user";
import { Profile } from "../../../../../domain/enums/profile";
import type { UpdateUserDTO } from "../../../../../application/ports/userPort";
import { DISCIPLINE_CATALOG } from "../../../../../shared/disciplineCatalog";
import { formatPhoneInput } from "../../../../../shared/phone";
import { groupMunicipalitiesForSelect } from "../../../../../shared/piauiMunicipalityMesorregion";

interface AdminEditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  municipalities: Municipality[];
  onUpdateUser: (data: UpdateUserDTO) => Promise<User>;
  isLoading?: boolean;
}

export function AdminEditUserModal({
  isOpen,
  onClose,
  user,
  municipalities,
  onUpdateUser,
  isLoading = false,
}: AdminEditUserModalProps) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [municipalityId, setMunicipalityId] = useState(user.municipalityId ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [authorizedDisciplines, setAuthorizedDisciplines] = useState(
    user.authorizedDisciplines.map((discipline) => discipline.name)
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const groupedMunicipalities = groupMunicipalitiesForSelect(municipalities);

  const handleClose = useCallback(() => {
    setName(user.name);
    setPhone(user.phone ?? "");
    setMunicipalityId(user.municipalityId ?? "");
    setAddress(user.address ?? "");
    setAuthorizedDisciplines(user.authorizedDisciplines.map((discipline) => discipline.name));
    setError("");
    setSuccess(false);
    onClose();
  }, [onClose, user]);

  useEffect(() => {
    if (!isOpen || !success) return;

    const timeoutId = window.setTimeout(() => {
      handleClose();
    }, 5000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [handleClose, isOpen, success]);

  const toggleAuthorizedDiscipline = (discipline: string) => {
    setAuthorizedDisciplines((current) =>
      current.includes(discipline)
        ? current.filter((item) => item !== discipline)
        : [...current, discipline]
    );
  };

  const handleSubmit = async () => {
    if (isLoading) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Informe o nome completo.");
      return;
    }

    if (!municipalityId) {
      setError("Selecione um município.");
      return;
    }

    if (user.profile === Profile.PROFESSOR && authorizedDisciplines.length === 0) {
      setError("Selecione ao menos uma disciplina autorizada para o professor.");
      return;
    }

    setError("");

    try {
      await onUpdateUser({
        id: user.id,
        name: trimmedName,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        municipalityId,
        authorizedDisciplines: user.profile === Profile.PROFESSOR ? authorizedDisciplines : undefined,
      });
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao salvar alterações.");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Editar Usuário" size="lg">
      {success ? (
        <div className="space-y-5">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-800">Usuário atualizado com sucesso</p>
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
                  value={user.email}
                  disabled
                  className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"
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

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700">Município</label>
                <select
                  value={municipalityId}
                  onChange={(e) => setMunicipalityId(e.target.value)}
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

          {user.profile === Profile.PROFESSOR ? (
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">Disciplinas autorizadas</p>
                <p className="mt-1 text-xs text-slate-500">
                  Ajuste quais disciplinas esse professor pode cadastrar na plataforma.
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
              {isLoading ? (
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
      )}
    </Modal>
  );
}

