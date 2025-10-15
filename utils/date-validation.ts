import moment from "moment";

/**
 * Fonction utilitaire pour valider les dates et éviter le bug iOS du 1er janvier 1970
 * 
 * Ce bug peut survenir sur iOS quand le DatePicker retourne une date incorrecte
 * correspondant à l'époque Unix (1er janvier 1970).
 * 
 * @param date - Date à valider (peut être string, Date, moment, etc.)
 * @param minYear - Année minimum acceptée (défaut: 2020)
 * @returns true si la date est valide, false sinon
 */
export const isValidDate = (date: any, minYear: number = 2020): boolean => {
  if (!date) return false;
  
  const dateObj = moment(date);
  if (!dateObj.isValid()) return false;
  
  // Rejeter les dates avant l'année minimum (évite le bug du 1er janvier 1970)
  const minValidDate = moment(`${minYear}-01-01`);
  if (dateObj.isBefore(minValidDate)) {
    console.warn(`🚨 Date invalide détectée (avant ${minYear}):`, dateObj.format());
    return false;
  }
  
  // Rejeter les dates dans le futur
  if (dateObj.isAfter(moment())) {
    console.warn("🚨 Date dans le futur détectée:", dateObj.format());
    return false;
  }
  
  return true;
};

/**
 * Fonction pour obtenir la date minimum sécurisée pour les DatePickers
 * 
 * @param minYear - Année minimum (défaut: 2020)
 * @returns Date object pour minimumDate du DatePicker
 */
export const getSafeMinimumDate = (minYear: number = 2020): Date => {
  return moment(`${minYear}-01-01`).toDate();
};

/**
 * Fonction pour obtenir la date maximum sécurisée pour les DatePickers
 * 
 * @returns Date object pour maximumDate du DatePicker (aujourd'hui)
 */
export const getSafeMaximumDate = (): Date => {
  return moment().toDate();
};

/**
 * Handler sécurisé pour les onChange des DatePickers
 * 
 * @param date - Date sélectionnée
 * @param onValidDate - Callback à appeler si la date est valide
 * @param onInvalidDate - Callback à appeler si la date est invalide (optionnel)
 * @param minYear - Année minimum acceptée (défaut: 2020)
 */
export const handleSafeDateChange = (
  date: any,
  onValidDate: (date: any) => void,
  onInvalidDate?: (date: any) => void,
  minYear: number = 2020
) => {
  if (isValidDate(date, minYear)) {
    onValidDate(date);
  } else {
    console.warn("📅 Date invalide ignorée dans handleSafeDateChange");
    if (onInvalidDate) {
      onInvalidDate(date);
    }
  }
};
