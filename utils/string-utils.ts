/**
 * Normalise une chaîne de caractères en retirant les accents
 * @param str La chaîne à normaliser
 * @returns La chaîne normalisée sans accents
 */
export function normalizeString(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * Normalise une chaîne pour la recherche locale
 * - casse insensible
 * - accents/diacritiques supprimés
 * - ligatures et variantes remplacées
 * - espaces multiples compressés
 */
export function normalizeForSearch(input: string): string {
  if (!input) return "";
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/ß/g, "ss")
    .replace(/đ/g, "d")
    .replace(/[’'`´]/g, "'")
    .replace(/[^a-z0-9'@._\- ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
