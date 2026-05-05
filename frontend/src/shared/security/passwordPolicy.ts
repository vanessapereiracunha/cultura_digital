export const MIN_PASSWORD_LENGTH = 12;

export function validatePasswordPolicy(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }

  if (!/[A-Z]/.test(password)) {
    return "A senha deve conter ao menos uma letra maiúscula.";
  }

  if (!/[a-z]/.test(password)) {
    return "A senha deve conter ao menos uma letra minúscula.";
  }

  if (!/\d/.test(password)) {
    return "A senha deve conter ao menos um número.";
  }

  if (!/[!@#$%^&*()_+\-=[\]{};:'"\\|,.<>/?`~]/.test(password)) {
    return "A senha deve conter ao menos um caractere especial.";
  }

  return null;
}

export const PASSWORD_POLICY_HINT =
  "Use no mínimo 12 caracteres com letra maiúscula, minúscula, número e símbolo.";

export const PASSWORD_POLICY_RULES = [
  `Mínimo de ${MIN_PASSWORD_LENGTH} caracteres`,
  "Pelo menos 1 letra maiúscula (A-Z)",
  "Pelo menos 1 letra minúscula (a-z)",
  "Pelo menos 1 número (0-9)",
  "Pelo menos 1 símbolo especial (ex: ! @ # $ %)",
];