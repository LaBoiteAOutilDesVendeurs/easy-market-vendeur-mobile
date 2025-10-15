import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import * as React from "react";
import { Alert, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { openSettings } from "../../utils/permisions";

export function showMessage(message: string) {
  openSettings(message);
}

// Variable globale pour gérer l'état du modal web
let webFormatModalCallback: ((visible: boolean) => void) | null = null;

export function setWebFormatModalCallback(callback: (visible: boolean) => void) {
  webFormatModalCallback = callback;
}

export function showWebFormatModal() {
  if (webFormatModalCallback) {
    webFormatModalCallback(true);
  }
}

// Variable globale pour gérer l'état du modal mobile (vidéos)
let mobileVideoModalCallback: ((visible: boolean) => void) | null = null;

export function setMobileVideoModalCallback(callback: (visible: boolean) => void) {
  mobileVideoModalCallback = callback;
}

export function showMobileVideoModal() {
  if (mobileVideoModalCallback) {
    mobileVideoModalCallback(true);
  }
}

// Composant Modal pour afficher les formats supportés sur web
export function WebFormatModal({ 
  visible, 
  onClose 
}: { 
  visible: boolean; 
  onClose: () => void;
}): React.ReactElement {
  return React.createElement(
    Modal,
    {
      visible: visible,
      transparent: true,
      animationType: "fade" as "none" | "slide" | "fade",
      onRequestClose: onClose
    },
    React.createElement(
      View,
      { style: styles.modalOverlay },
      React.createElement(
        View,
        { style: styles.modalContent },
        // Icône d'information
        React.createElement(
          View,
          { style: styles.iconContainer },
          React.createElement(Text, { style: styles.iconText }, "ℹ️")
        ),
        // Titre
        React.createElement(
          Text,
          { style: styles.modalTitle },
          "Formats d'images non supportés"
        ),
        // Message
        React.createElement(
          Text,
          { style: styles.modalMessage },
          "Sur la version web, seuls les formats suivants sont acceptés :"
        ),
        // Liste des formats acceptés
        React.createElement(
          View,
          { style: styles.formatList },
          React.createElement(Text, { style: styles.formatItem }, "✅ JPEG (.jpg, .jpeg)"),
          React.createElement(Text, { style: styles.formatItem }, "✅ PNG (.png)"),
          React.createElement(Text, { style: styles.formatItem }, "✅ GIF (.gif)")
        ),
        // Format non supporté
        React.createElement(
          Text,
          { style: styles.notSupported },
          "❌ HEIC/HEIF non supporté"
        ),
        // Astuce
        React.createElement(
          Text,
          { style: styles.tip },
          "💡 ",
          React.createElement(Text, { style: styles.tipBold }, "Astuce :"),
          " Utilisez l'application mobile pour un support complet de tous les formats."
        ),
        // Bouton OK
        React.createElement(
          TouchableOpacity,
          { style: styles.button, onPress: onClose },
          React.createElement(Text, { style: styles.buttonText }, "J'ai compris")
        )
      )
    )
  );
}

// Composant Modal pour alerter sur les vidéos non supportées sur mobile
export function MobileVideoFormatModal({ 
  visible, 
  onClose 
}: { 
  visible: boolean; 
  onClose: () => void;
}): React.ReactElement {
  return React.createElement(
    Modal,
    {
      visible: visible,
      transparent: true,
      animationType: "fade" as "none" | "slide" | "fade",
      onRequestClose: onClose
    },
    React.createElement(
      View,
      { style: styles.modalOverlay },
      React.createElement(
        View,
        { style: styles.modalContent },
        // Icône d'avertissement
        React.createElement(
          View,
          { style: styles.iconContainer },
          React.createElement(Text, { style: styles.iconText }, "⚠️")
        ),
        // Titre
        React.createElement(
          Text,
          { style: styles.modalTitle },
          "Vidéos non supportées"
        ),
        // Message
        React.createElement(
          Text,
          { style: styles.modalMessage },
          "Pour l'ajout de produits, seules les images sont acceptées."
        ),
        // Liste des formats acceptés
        React.createElement(
          View,
          { style: styles.formatList },
          React.createElement(Text, { style: styles.formatItem }, "✅ JPEG (.jpg, .jpeg)"),
          React.createElement(Text, { style: styles.formatItem }, "✅ PNG (.png)"),
          React.createElement(Text, { style: styles.formatItem }, "✅ GIF (.gif)"),
          React.createElement(Text, { style: styles.formatItem }, "✅ HEIC/HEIF (.heic, .heif)")
        ),
        // Format non supporté
        React.createElement(
          Text,
          { style: styles.notSupported },
          "❌ Vidéos non supportées (.mp4, .mov, etc.)"
        ),
        // Astuce
        React.createElement(
          Text,
          { style: styles.tip },
          "💡 ",
          React.createElement(Text, { style: styles.tipBold }, "Astuce :"),
          " Veuillez sélectionner uniquement des images pour vos produits."
        ),
        // Bouton OK
        React.createElement(
          TouchableOpacity,
          { style: styles.button, onPress: onClose },
          React.createElement(Text, { style: styles.buttonText }, "J'ai compris")
        )
      )
    )
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    width: '100%',
    maxWidth: 400,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  iconText: {
    fontSize: 48,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
  },
  modalMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
    lineHeight: 20,
  },
  formatList: {
    backgroundColor: '#F0F9FF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  formatItem: {
    fontSize: 14,
    color: '#2563EB',
    marginVertical: 4,
    fontWeight: '500',
  },
  notSupported: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 15,
  },
  tip: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    lineHeight: 18,
  },
  tipBold: {
    fontWeight: 'bold',
    color: '#92400E',
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

/**
 * Convertit une image HEIC en JPEG pour assurer la compatibilité
 * @param uri - URI de l'image à convertir
 * @returns URI de l'image convertie ou l'URI originale si pas de conversion nécessaire
 */
async function convertImageIfNeeded(uri: string): Promise<string> {
  try {
    // Vérifier si l'image est au format HEIC
    const isHeic = uri.toLowerCase().includes('.heic') || 
                   uri.toLowerCase().includes('.heif');
    
    if (!isHeic && Platform.OS !== 'ios') {
      // Pas de conversion nécessaire sur Android pour les autres formats
      return uri;
    }

    // Sur iOS, toujours convertir pour s'assurer de la compatibilité
    // Sur Android, convertir uniquement si HEIC détecté
    if (Platform.OS === 'ios' || isHeic) {
      console.log('🔄 Conversion de l\'image en JPEG...');
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        uri,
        [], // Pas de manipulation, juste conversion
        {
          compress: 0.9, // Légère compression pour réduire la taille
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );
      console.log('✅ Image convertie avec succès');
      return manipulatedImage.uri;
    }

    return uri;
  } catch (error) {
    console.error('❌ Erreur lors de la conversion de l\'image:', error);
    // En cas d'erreur, retourner l'URI originale
    return uri;
  }
}

export async function getCameraPermissionAsync(message?: string) {
  const { granted } = await ImagePicker.getCameraPermissionsAsync();
  if (!granted) {
    const { granted: g2 } = await ImagePicker.requestCameraPermissionsAsync();
    if (!g2) {
      showMessage(
        message ||
          "Les autorisations de camera ont été refusées, veuillez vérifier les paramètres de l'application"
      );
      return false;
    }
  }
  return true;
}

export async function getMediaPermissionAsync(message?: string) {
  const { granted } = await ImagePicker.getMediaLibraryPermissionsAsync();
  if (!granted) {
    const { granted: g2 } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!g2) {
      showMessage(
        message ||
          "Les autorisations de media ont été refusées, veuillez vérifier les paramètres de l'application"
      );
      return false;
    }
  }
  return true;
}

// Gestionnaire global d'erreurs pour web - intercepte les erreurs de fichiers non supportés
if (Platform.OS === "web" && typeof window !== 'undefined') {
  let originalErrorHandler: any = null;
  
  // Installer le gestionnaire une seule fois
  if (!(window as any).__heicErrorHandlerInstalled) {
    originalErrorHandler = window.onerror;
    
    window.onerror = function(message, source, lineno, colno, error) {
      // Vérifier si c'est une erreur de type de fichier non supporté
      if (typeof message === 'string' && 
          (message.includes('Unsupported file type') || 
           message.includes('Only images and videos are supported'))) {
        console.error('❌ Format d\'image non supporté détecté via window.onerror');
        showWebFormatModal();
        return true; // Empêche l'affichage de l'erreur dans la console
      }
      
      // Sinon, appeler le gestionnaire original
      if (originalErrorHandler) {
        return originalErrorHandler(message, source, lineno, colno, error);
      }
      return false;
    };
    
    // Aussi intercepter les promesses rejetées non gérées
    window.addEventListener('unhandledrejection', function(event) {
      if (event.reason?.message && 
          (event.reason.message.includes('Unsupported file type') || 
           event.reason.message.includes('Only images and videos are supported'))) {
        console.error('❌ Format d\'image non supporté détecté via unhandledrejection');
        showWebFormatModal();
        event.preventDefault(); // Empêche l'affichage de l'erreur
      }
    });
    
    (window as any).__heicErrorHandlerInstalled = true;
    console.log('✅ Gestionnaire d\'erreurs HEIC installé pour web');
  }
}

export async function launchImageLibraryAsync(
  options?: ImagePicker.ImagePickerOptions,
  unGrantedMessage?: string
) {
  const granted = await getMediaPermissionAsync(unGrantedMessage);
  if (!granted) {
    return null;
  }
  
  // Configuration adaptée selon la plateforme
  const pickerOptions: ImagePicker.ImagePickerOptions = {
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: Platform.OS !== "web",
    quality: 1,
    base64: true, // Toujours demander le base64 pour la compatibilité web
    exif: Platform.OS !== "web", // HEIC metadata seulement sur mobile
    allowsMultipleSelection: false,
    ...options,
  };

  console.log('📸 Ouverture du sélecteur d\'images...');
  
  let result;
  try {
    result = await ImagePicker.launchImageLibraryAsync(pickerOptions);
  } catch (error: any) {
    // Sur web, si l'erreur concerne un format non supporté (HEIC, etc.)
    if (Platform.OS === "web" && (
      error?.message?.includes("Unsupported file type") ||
      error?.message?.includes("Only images and videos are supported")
    )) {
      console.error('❌ Format d\'image non supporté sur web (via try-catch)');
      // Afficher le modal pour expliquer les formats supportés
      showWebFormatModal();
      return null;
    }
    // Re-throw pour les autres erreurs
    throw error;
  }
  
  if (result.canceled) return null;
  
  // Sur web, convertir le base64 en data URL si nécessaire
  if (Platform.OS === "web" && result.assets && result.assets.length > 0) {
    for (let i = 0; i < result.assets.length; i++) {
      const asset = result.assets[i];
      
      // Si on a du base64 mais pas de data URL, créer la data URL
      if (asset.base64 && asset.uri && !asset.uri.startsWith('data:')) {
        const mimeType = asset.mimeType || 'image/jpeg';
        const dataUrl = `data:${mimeType};base64,${asset.base64}`;
        console.log('🔄 Conversion base64 en data URL pour le web');
        result.assets[i] = {
          ...asset,
          uri: dataUrl,
        };
      }
    }
  }
  
  // DÉTECTION DES VIDÉOS SUR MOBILE - Afficher modal d'alerte
  if (Platform.OS !== "web" && result.assets && result.assets.length > 0) {
    for (const asset of result.assets) {
      // Vérifier si c'est une vidéo via le type ou l'extension
      const isVideo = asset.type === 'video' || 
                      asset.uri?.toLowerCase().match(/\.(mp4|mov|avi|wmv|flv|mkv|webm|m4v)$/i);
      
      if (isVideo) {
        console.log('⚠️ Vidéo détectée sur mobile - Affichage du modal d\'alerte');
        showMobileVideoModal();
        return null; // Annuler la sélection
      }
    }
  }
  
  // Convertir l'image si nécessaire (HEIC → JPEG) - SEULEMENT SUR MOBILE
  if (Platform.OS !== "web" && result.assets && result.assets.length > 0) {
    for (let i = 0; i < result.assets.length; i++) {
      const asset = result.assets[i];
      if (asset.uri) {
        const convertedUri = await convertImageIfNeeded(asset.uri);
        result.assets[i] = {
          ...asset,
          uri: convertedUri,
          // Mettre à jour le nom du fichier pour refléter le nouveau format
          fileName: asset.fileName?.replace(/\.heic$/i, '.jpg').replace(/\.heif$/i, '.jpg') || 'image.jpg',
        };
      }
    }
  }
  
  return result;
}
export async function launchCameraAsync(
  options?: ImagePicker.ImagePickerOptions,
  unGrantedMessage?: string
) {
  const granted = await getCameraPermissionAsync(unGrantedMessage);
  if (!granted) {
    return null;
  }
  let result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    quality: 1,
    ...options,
  });

  if (result.canceled) return null;

  // Convertir l'image si nécessaire (HEIC → JPEG) - SEULEMENT SUR MOBILE
  if (Platform.OS !== "web" && result.assets && result.assets.length > 0) {
    for (let i = 0; i < result.assets.length; i++) {
      const asset = result.assets[i];
      if (asset.uri) {
        const convertedUri = await convertImageIfNeeded(asset.uri);
        result.assets[i] = {
          ...asset,
          uri: convertedUri,
          // Mettre à jour le nom du fichier pour refléter le nouveau format
          fileName: asset.fileName?.replace(/\.heic$/i, '.jpg').replace(/\.heif$/i, '.jpg') || 'image.jpg',
        };
      }
    }
  }

  return result;
}
