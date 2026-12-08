export const RESERVED_SLUGS = new Set([
  "admin",
  "login",
  "register",
  "signup",
  "demo",
  "api",
  "auth",
  "dashboard",
  "settings",
  "pricing",
  "about",
  "terms",
  "privacy",
]);

const SLUG_REGEX = /^[a-z0-9-]{3,40}$/;

export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateSlug(slug: string): { valid: boolean; error?: string } {
  if (!SLUG_REGEX.test(slug)) {
    return {
      valid: false,
      error: "Usa entre 3 y 40 caracteres: solo letras minúsculas, números y guiones.",
    };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return {
      valid: false,
      error: "Este enlace está reservado. Elige otro nombre para tu tienda.",
    };
  }
  return { valid: true };
}
