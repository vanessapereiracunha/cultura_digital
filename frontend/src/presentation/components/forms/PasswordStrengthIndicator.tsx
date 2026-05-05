import { validatePasswordPolicy } from "../../../shared/security/passwordPolicy";

interface PasswordStrengthIndicatorProps {
  password: string;
}

export type PasswordStrength = "fraca" | "media" | "forte";

function calculatePasswordStrength(password: string): PasswordStrength {
  if (validatePasswordPolicy(password) !== null) {
    return "fraca";
  }

  let strengthScore = 0;

  if (password.length >= 12) strengthScore++;
  if (password.length >= 16) strengthScore++;
  if (password.length >= 20) strengthScore++;

  if (/[A-Z]/.test(password)) strengthScore++;
  if (/[a-z]/.test(password)) strengthScore++;
  if (/\d/.test(password)) strengthScore++;
  if (/[!@#$%^&*()_+\-=[\]{};:'"\\|,.<>/?`~]/.test(password)) strengthScore++;

  if (/123|234|345|456/.test(password)) strengthScore--;
  if (/abc|bcd|cde|def/.test(password)) strengthScore--;
  if (/aaa|bbb|ccc/.test(password)) strengthScore--;

  if (strengthScore <= 2) return "fraca";
  if (strengthScore <= 5) return "media";
  return "forte";
}

function getStrengthLabel(strength: PasswordStrength): string {
  switch (strength) {
    case "fraca":
      return "Fraca";
    case "media":
      return "Média";
    case "forte":
      return "Forte";
  }
}

function getStrengthColor(strength: PasswordStrength): {
  bar: string;
  text: string;
  bg: string;
} {
  switch (strength) {
    case "fraca":
      return {
        bar: "bg-red-500",
        text: "text-red-600",
        bg: "bg-red-50",
      };
    case "media":
      return {
        bar: "bg-amber-500",
        text: "text-amber-600",
        bg: "bg-amber-50",
      };
    case "forte":
      return {
        bar: "bg-green-500",
        text: "text-green-600",
        bg: "bg-green-50",
      };
  }
}

export default function PasswordStrengthIndicator({
  password,
}: PasswordStrengthIndicatorProps) {
  if (!password) {
    return null;
  }

  const strength = calculatePasswordStrength(password);
  const colors = getStrengthColor(strength);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-600">
          Força da senha
        </span>
        <span className={`text-xs font-semibold ${colors.text}`}>
          {getStrengthLabel(strength)}
        </span>
      </div>

      <div className={`h-2 w-full rounded-full bg-slate-200 overflow-hidden`}>
        <div
          className={`h-full ${colors.bar} transition-all duration-300`}
          style={{
            width:
              strength === "fraca" ? "33%" : strength === "media" ? "66%" : "100%",
          }}
        />
      </div>
    </div>
  );
}
