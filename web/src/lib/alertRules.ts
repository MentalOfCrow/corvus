/** A JSON text of a value with object keys sorted, so two objects with the same fields compare equal whatever order
 * their keys were written in (the server's settings and a default copied by the form can differ in order). */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined);
    entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "undefined";
}

/**
 * Whether the alert rules form differs from the saved settings. The form copies a rule's default values into
 * `rules` the first time that rule is touched, so each rule is compared as its own entry, or else its default:
 * turning a switch on and off again is not a change.
 */
export function alertSettingsDirty<R, S extends { rules: Record<string, R> }>(
  saved: S,
  draft: S,
  infos: readonly { id: string; default: R }[],
): boolean {
  const { rules: savedRules, ...savedRest } = saved;
  const { rules: draftRules, ...draftRest } = draft;
  if (canonical(savedRest) !== canonical(draftRest)) return true;
  const defaults = new Map(infos.map((info) => [info.id, info.default]));
  const ids = new Set([...Object.keys(savedRules), ...Object.keys(draftRules), ...defaults.keys()]);
  for (const id of ids) {
    const before = savedRules[id] ?? defaults.get(id);
    const after = draftRules[id] ?? defaults.get(id);
    if (canonical(before) !== canonical(after)) return true;
  }
  return false;
}
