export class ValidationError extends Error {}

export function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ValidationError('Corps de requête invalide');
  }
  return value as Record<string, unknown>;
}

export function requiredString(
  value: unknown,
  label: string,
  maxLength: number
): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ValidationError(`${label} est requis`);
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new ValidationError(
      `${label} ne doit pas dépasser ${maxLength.toLocaleString('fr-FR')} caractères`
    );
  }
  return normalized;
}

export function optionalString(
  value: unknown,
  label: string,
  maxLength: number
): string {
  if (value == null) return '';
  if (typeof value !== 'string') {
    throw new ValidationError(`${label} doit être du texte`);
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new ValidationError(
      `${label} ne doit pas dépasser ${maxLength.toLocaleString('fr-FR')} caractères`
    );
  }
  return normalized;
}

export function optionalBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function stringArray(
  value: unknown,
  label: string,
  maxItems: number,
  maxItemLength: number
): string[] {
  if (!Array.isArray(value)) {
    throw new ValidationError(`${label} doit être une liste`);
  }
  return value.slice(0, maxItems).map((item) =>
    requiredString(item, label, maxItemLength)
  );
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Erreur inconnue';
}
