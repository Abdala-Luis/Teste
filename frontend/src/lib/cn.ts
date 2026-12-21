type ClassValue = string | number | null | undefined | false | ClassValue[];

/** Combina classes condicionalmente, ignorando valores falsy. */
export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];
  const walk = (v: ClassValue) => {
    if (!v) return;
    if (Array.isArray(v)) return v.forEach(walk);
    out.push(String(v));
  };
  inputs.forEach(walk);
  return out.join(" ");
}
