import { Platform } from 'react-native';

// Configuration des images pour le web et mobile
export const getImageForWeb = (imageId: number) => {
  const webImageMap: { [key: number]: any } = {
    28: require("../assets/icons/notifications.png"),
    29: require("../assets/icons/profile.png"),
    30: require("../assets/icons/calendrier.png"),
    31: require("../assets/icons/eau.png"),
    32: require("../assets/icons/salaire.png"),
    33: require("../assets/icons/electricite.png"),
    34: require("../assets/icons/transport.png"),
    35: require("../assets/icons/autre.png"), // Remplacement pour approvisionnement
    36: require("../assets/icons/publicite.png"),
    37: require("../assets/icons/impots-taxes.png"),
    38: require("../assets/icons/Loyer_icon.png"),
    39: require("../assets/icons/autre.png"), // Fallback pour approvisionnement
    40: require("../assets/icons/autre.png"),
    41: require("../assets/icons/autre.png"),
    42: require("../assets/icons/autre.png"),
    43: require("../assets/icons/autre.png"),
    44: require("../assets/icons/autre.png"),
    45: require("../assets/icons/autre.png"),
    46: require("../assets/icons/autre.png"),
    47: require("../assets/icons/autre.png"),
    48: require("../assets/icons/autre.png"),
    49: require("../assets/icons/autre.png"),
    50: require("../assets/icons/autre.png"),
  };
  
  return webImageMap[imageId] || require("../assets/icons/autre.png");
};

// Fonction pour obtenir une image sécurisée selon la plateforme
export const getSafeImage = (imageData: any, fallbackImage: any) => {
  try {
    const isWeb = Platform.OS === "web";
    
    // Si c'est déjà un require() valide (number)
    if (typeof imageData === 'number' && imageData > 0) {
      if (isWeb) {
        return getImageForWeb(imageData);
      }
      return imageData;
    }
    
    // Si c'est un objet valide
    if (typeof imageData === 'object' && imageData !== null) {
      return imageData;
    }
    
    // Si c'est une chaîne JSON, essayer de la parser
    if (typeof imageData === 'string') {
      try {
        const parsed = JSON.parse(imageData);
        if (typeof parsed === 'object' && parsed !== null) {
          return parsed;
        }
      } catch {
        // Si le parsing échoue, utiliser le fallback
      }
    }
    
    return fallbackImage;
  } catch (error) {
    console.warn('Erreur lors de la validation de l\'image:', error);
    return fallbackImage;
  }
};

// Configuration des types de dépenses avec gestion web/mobile
export const getExpenseTypeImage = (type: string) => {
  const isWeb = Platform.OS === "web";
  
  const imageMap: { [key: string]: any } = {
    salaire: require("../assets/icons/euro2.png"),
    electricite: require("../assets/icons/electricite.png"),
    eau: require("../assets/icons/eau2.png"),
    transport: require("../assets/icons/transport.png"),
    approvisionement: isWeb ? require("../assets/icons/achat.png") : require("../assets/icons/achat2.png"),
    publicite: require("../assets/icons/publicite.png"),
    impots_et_taxes: require("../assets/icons/impots-taxes.png"),
    loyer: require("../assets/icons/Loyer_icon.png"),
    autre: { name: "link", type: "antdesign", color: "#666" },
  };
  
  return imageMap[type] || { name: "link", type: "antdesign", color: "#666" };
}; 