/** localStorage, s'il est accessible (il peut lever une erreur, ex. iframe sandboxée). */
export function stockage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
