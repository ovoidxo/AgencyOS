export const PASSWORD_REQUIREMENTS = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (password: string) => password.length >= 8
  },
  {
    id: "uppercase",
    label: "One uppercase letter",
    test: (password: string) => /[A-Z]/.test(password)
  },
  {
    id: "lowercase",
    label: "One lowercase letter",
    test: (password: string) => /[a-z]/.test(password)
  },
  {
    id: "number",
    label: "One number",
    test: (password: string) => /\d/.test(password)
  },
  {
    id: "special",
    label: "One special character",
    test: (password: string) => /[^A-Za-z0-9]/.test(password)
  }
] as const;

export function passwordRequirementResults(password: string) {
  return PASSWORD_REQUIREMENTS.map((requirement) => ({
    ...requirement,
    met: requirement.test(password)
  }));
}

export function validatePassword(password: string) {
  const missing = passwordRequirementResults(password).filter((requirement) => !requirement.met);

  return {
    valid: missing.length === 0,
    missing,
    message:
      missing.length === 0
        ? null
        : `Password must include ${missing.map((requirement) => requirement.label.toLowerCase()).join(", ")}.`
  };
}
