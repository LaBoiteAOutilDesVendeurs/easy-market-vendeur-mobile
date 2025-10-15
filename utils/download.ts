import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import moment from "moment";
import { useState } from "react";
import { Alert, Linking, Platform, Share } from "react-native";
import { ApiUrl } from "./api/URL";
import { getItem } from "./userStorage";

const cashDir = FileSystem.cacheDirectory + "giphy/";

// Fonction pour récupérer le token d'authentification
async function getAuthToken(): Promise<string | null> {
  try {
    const auth = await getItem("auth", { user: undefined, token: undefined });
    return auth?.token || null;
  } catch (error) {
    console.error("Erreur lors de la récupération du token:", error);
    return null;
  }
}

// Fonction pour tester la connectivité de l'API
async function testApiConnection(url: string): Promise<boolean> {
  try {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
      Accept: "application/vnd.ms-excel, application/octet-stream, */*",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    console.log("🔍 [testApiConnection] Test de l'URL:", url);
    console.log("🔍 [testApiConnection] Headers:", headers);

    // Utiliser GET au lieu de HEAD pour être plus compatible
    const response = await fetch(url, {
      method: "GET",
      headers,
    });

    console.log("🔍 [testApiConnection] Status:", response.status);
    console.log("🔍 [testApiConnection] OK:", response.ok);

    return response.status >= 200 && response.status < 300;
  } catch (error) {
    console.error("🔍 [testApiConnection] Erreur:", error);
    return false;
  }
}

// Checks if gif directory exists. If not, creates it
async function ensureDirExists() {
  try {
    const dirInfo = await FileSystem.getInfoAsync(cashDir);
    if (!dirInfo.exists) {
      console.log("Gif directory doesn't exist, creating…");
      await FileSystem.makeDirectoryAsync(cashDir, { intermediates: true });
    }
  } catch (error) {
    console.error("🔍 [ensureDirExists] Erreur lors de la vérification du répertoire:", error);
    // En cas d'erreur, essayer de créer le répertoire directement
    try {
      await FileSystem.makeDirectoryAsync(cashDir, { intermediates: true });
      console.log("🔍 [ensureDirExists] Répertoire créé avec succès");
    } catch (createError) {
      console.error("🔍 [ensureDirExists] Erreur lors de la création du répertoire:", createError);
    }
  }
}

// Downloads all gifs specified as array of IDs
export async function exportJsonFile(slug: string) {
  // Essayer plusieurs endpoints d'export
  const urls = [
    `${ApiUrl}/api/mobile/vendeur/${slug}/export_commandes/`,
    `${ApiUrl}/api/vendeur/${slug}/export_commandes/`,
  ];

  for (const url of urls) {
    try {
      console.log("🔍 [exportJsonFile] Test de l'endpoint:", url);
      
      // Essayer directement le téléchargement sans test préalable
      const result = await downloadTmpFile(url, "xls");
      if (result) {
        console.log("🔍 [exportJsonFile] Téléchargement réussi:", result);
        return result;
      }
    } catch (error) {
      console.error("🔍 [exportJsonFile] Erreur avec l'endpoint:", url, error);
    }
  }

  console.error(
    "🔍 [exportJsonFile] Aucun endpoint d'export des commandes n'est accessible"
  );
  return null;
}

export async function exportProductsFile(slug: string) {
  // Essayer plusieurs endpoints d'export
  const urls = [
    `${ApiUrl}/api/mobile/vendeur/${slug}/export_produit/`,
    `${ApiUrl}/api/vendeur/${slug}/export_produit/`,
  ];

  for (const url of urls) {
    try {
      console.log("🔍 [exportProductsFile] Test de l'endpoint:", url);
      
      // Essayer directement le téléchargement sans test préalable
      const result = await downloadTmpFile(url, "xls");
      if (result) {
        console.log("🔍 [exportProductsFile] Téléchargement réussi:", result);
        return result;
      }
    } catch (error) {
      console.error(
        "🔍 [exportProductsFile] Erreur avec l'endpoint:",
        url,
        error
      );
    }
  }

  console.error(
    "🔍 [exportProductsFile] Aucun endpoint d'export des produits n'est accessible"
  );
  return null;
}

const downloadTmpFile = async (url: string, ext: "xls" | "pdf", retryCount = 0): Promise<string | null> => {
  console.log(
    "🔍 [downloadTmpFile] Début du téléchargement, URL:",
    url,
    "ext:",
    ext,
    "tentative:",
    retryCount + 1
  );

  if (Platform.OS === "web") {
    console.log("🔍 [downloadTmpFile] Web détecté, retour de l'URL");
    return url;
  }

  try {
    console.log("🔍 [downloadTmpFile] Création du répertoire");
    await ensureDirExists();

    const date = moment().format("DD_MM_YYYY_HH_mm");
    const file = cashDir + `export_${date}.${ext}`;
    console.log("🔍 [downloadTmpFile] Fichier de destination:", file);

    // Ajouter les headers d'authentification
    const token = await getAuthToken();
    const downloadOptions: FileSystem.DownloadOptions = {
      headers: {
        Accept: "application/vnd.ms-excel, application/octet-stream, */*",
        "User-Agent": "EasyMarket-Mobile/1.0",
      },
    };

    if (token) {
      downloadOptions.headers = {
        ...downloadOptions.headers,
        Authorization: `Bearer ${token}`,
      };
      console.log("🔍 [downloadTmpFile] Token d'authentification ajouté");
    } else {
      console.log("🔍 [downloadTmpFile] Aucun token d'authentification");
    }

    console.log(
      "🔍 [downloadTmpFile] Début du téléchargement avec FileSystem.downloadAsync"
    );

    const result = await FileSystem.downloadAsync(url, file, downloadOptions);
    console.log("🔍 [downloadTmpFile] Résultat du téléchargement:", result);
    
    if (result.status === 200) {
      console.log("🔍 [downloadTmpFile] Téléchargement terminé avec succès");
      return file;
    } else {
      console.error("🔍 [downloadTmpFile] Échec du téléchargement, status:", result.status);
      
      // Retry logic pour les erreurs de statut
      if (retryCount < 2 && result.status >= 500) {
        console.log("🔍 [downloadTmpFile] Retry après erreur serveur, tentative:", retryCount + 1);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1))); // Délai progressif
        return downloadTmpFile(url, ext, retryCount + 1);
      }
      
      return null;
    }
  } catch (e) {
    console.error("🔍 [downloadTmpFile] Erreur lors du téléchargement:", e);
    
    // Retry logic pour les erreurs de connexion
    const error = e as Error;
    if (retryCount < 2 && (
      error.message?.includes('Network request failed') ||
      error.message?.includes('ConnectionResetError') ||
      error.message?.includes('timeout')
    )) {
      console.log("🔍 [downloadTmpFile] Retry après erreur réseau, tentative:", retryCount + 1);
      await new Promise(resolve => setTimeout(resolve, 2000 * (retryCount + 1))); // Délai progressif
      return downloadTmpFile(url, ext, retryCount + 1);
    }
    
    // Gestion d'erreur plus spécifique
    if (error.message && error.message.includes('Network request failed')) {
      Alert.alert("Erreur de connexion", "Vérifiez votre connexion internet et réessayez");
    } else if (error.message && error.message.includes('ENOENT')) {
      Alert.alert("Erreur de fichier", "Impossible de créer le fichier de téléchargement");
    } else {
      Alert.alert("Erreur", "Une erreur est survenue lors du téléchargement");
    }
    
    return null;
  }
};

export function useDownloadFile() {
  const [loading, setLoading] = useState(false);

  const exec = async (slug: string) => {
    if (!slug) {
      Alert.alert("Erreur", "Slug utilisateur manquant");
      return;
    }

    setLoading(true);
    try {
      console.log("🔍 [useDownloadFile] Début de l'export pour slug:", slug);
      const res = await exportJsonFile(slug);
      console.log("🔍 [useDownloadFile] Résultat export:", res);

      if (res) {
        console.log("🔍 [useDownloadFile] Lancement du partage avec:", res);
        await shareFile(res);
        console.log("🔍 [useDownloadFile] Partage terminé");
      } else {
        console.log("🔍 [useDownloadFile] Aucun résultat d'export");
        Alert.alert(
          "Erreur",
          "Impossible d'exporter les commandes. Vérifiez votre connexion."
        );
      }
    } catch (error) {
      console.error("🔍 [useDownloadFile] Erreur lors de l'export:", error);
      Alert.alert("Erreur", "Une erreur est survenue lors de l'export");
    } finally {
      console.log("🔍 [useDownloadFile] Arrêt du loader");
      setLoading(false);
    }
  };

  return {
    loading,
    onDonwload: exec,
  };
}

export function useDownloadProducts() {
  const [loading, setLoading] = useState(false);

  const exec = async (slug: string) => {
    if (!slug) {
      Alert.alert("Erreur", "Slug utilisateur manquant");
      return;
    }

    setLoading(true);
    try {
      console.log(
        "🔍 [useDownloadProducts] Début de l'export pour slug:",
        slug
      );
      const res = await exportProductsFile(slug);
      console.log("🔍 [useDownloadProducts] Résultat export:", res);

      if (res) {
        console.log("🔍 [useDownloadProducts] Lancement du partage avec:", res);
        await shareFile(res);
        console.log("🔍 [useDownloadProducts] Partage terminé");
      } else {
        console.log("🔍 [useDownloadProducts] Aucun résultat d'export");
        Alert.alert(
          "Erreur",
          "Impossible d'exporter les produits. Vérifiez votre connexion."
        );
      }
    } catch (error) {
      console.error("🔍 [useDownloadProducts] Erreur lors de l'export:", error);
      Alert.alert("Erreur", "Une erreur est survenue lors de l'export");
    } finally {
      console.log("🔍 [useDownloadProducts] Arrêt du loader");
      setLoading(false);
    }
  };

  return {
    loading,
    onDonwload: exec,
  };
}

export function useDownloadFileFromUrl() {
  const [loading, setLoading] = useState(false);

  const exec = async (url: string) => {
    console.log(
      "🔍 [useDownloadFileFromUrl] Début du téléchargement, URL:",
      url
    );
    setLoading(true);

    try {
      const res = await downloadTmpFile(url, "pdf");
      console.log(
        "🔍 [useDownloadFileFromUrl] Résultat du téléchargement:",
        res
      );

      if (res) {
        console.log(
          "🔍 [useDownloadFileFromUrl] Fichier téléchargé, lancement du partage"
        );
        await shareFile(res);
      } else {
        console.log("🔍 [useDownloadFileFromUrl] Échec du téléchargement");
        Alert.alert("Erreur", "Impossible de télécharger le fichier");
      }
    } catch (error) {
      console.error(
        "🔍 [useDownloadFileFromUrl] Erreur lors du téléchargement:",
        error
      );
      Alert.alert("Erreur", "Une erreur est survenue lors du téléchargement");
    } finally {
      console.log("🔍 [useDownloadFileFromUrl] Arrêt du loader");
      setLoading(false);
    }
  };

  return {
    loading,
    onDonwload: exec,
  };
}

export async function shareFile(url: string) {
  console.log("🔍 [shareFile] Début du partage, URL:", url);
  console.log("🔍 [shareFile] Platform:", Platform.OS);

  if (Platform.OS === "web") {
    try {
      await Linking.openURL(url);
      console.log("🔍 [shareFile] Fichier ouvert sur web");
    } catch (error) {
      console.error(
        "🔍 [shareFile] Erreur lors de l'ouverture du lien:",
        error
      );
      Alert.alert("Erreur", "Impossible d'ouvrir le fichier");
    }
  } else {
    // Vérifier si le fichier existe (optionnel, ne pas bloquer si erreur)
    try {
      const fileInfo = await FileSystem.getInfoAsync(url);
      console.log("🔍 [shareFile] Info fichier:", fileInfo);

      if (!fileInfo.exists) {
        console.error("🔍 [shareFile] Le fichier n'existe pas:", url);
        Alert.alert("Erreur", "Le fichier téléchargé n'existe pas");
        return;
      }
    } catch (error) {
      console.warn(
        "🔍 [shareFile] Impossible de vérifier le fichier, continuation du partage:",
        error
      );
      // Ne pas retourner, continuer avec le partage
    }

    // Essayer d'abord expo-sharing (plus fiable sur iOS)
    try {
      console.log("🔍 [shareFile] Tentative de partage iOS avec expo-sharing");
      const isAvailable = await Sharing.isAvailableAsync();
      console.log("🔍 [shareFile] Sharing disponible:", isAvailable);

      if (!isAvailable) {
        console.log(
          "🔍 [shareFile] Sharing non disponible, tentative avec Share natif"
        );
        throw new Error("Sharing non disponible");
      }

      await Sharing.shareAsync(url, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Partager le fichier exporté",
        UTI: "org.openxmlformats.spreadsheetml.sheet",
      });
      console.log(
        "🔍 [shareFile] Fichier partagé avec succès via expo-sharing"
      );
    } catch (sharingError) {
      console.error(
        "🔍 [shareFile] Erreur lors du partage expo-sharing:",
        sharingError
      );

      // Fallback vers Share natif
      try {
        console.log("🔍 [shareFile] Tentative de fallback avec Share natif");
        const result = await Share.share({
          url: url,
          title: "Export EasyMarket",
          message: "Voici votre fichier exporté",
        });

        if (result.action === Share.sharedAction) {
          console.log(
            "🔍 [shareFile] Fichier partagé avec succès via Share iOS"
          );
        } else if (result.action === Share.dismissedAction) {
          console.log("🔍 [shareFile] Partage annulé par l'utilisateur");
        }
      } catch (shareError) {
        console.error(
          "🔍 [shareFile] Erreur lors du partage Share natif:",
          shareError
        );

        // Dernier recours : essayer sans options
        try {
          console.log("🔍 [shareFile] Tentative de partage simple");
          await Sharing.shareAsync(url);
          console.log(
            "🔍 [shareFile] Fichier partagé avec succès via partage simple"
          );
        } catch (finalError) {
          console.error("🔍 [shareFile] Erreur finale:", finalError);
          Alert.alert("Erreur", "Impossible de partager le fichier");
        }
      }
    }
  }
}