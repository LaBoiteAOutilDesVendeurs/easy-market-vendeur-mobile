import { SerializedError } from "@reduxjs/toolkit";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
// import { Image, getRealPath } from "react-native-compressor";
import { Category, Product, SubCategory, User } from "../../types";

import { DIMENSIONS } from "../../constants/constants";
import store, { RootState } from "../../redux/root";
import { getDateLabel } from "../time";
import { ApiUrl } from "./URL";
export const isVarSize = (type?: Product["type"]) => {
  if (!type) return false;
  return type === "taille_unique_avec_couleur" || type === "taille_variable";
};

export function isTablet() {
  return DIMENSIONS.width > 480;
}

const Image = {
  compress: async (uri: string, options: any) => uri,
};

const getRealPath = async (uri: string, type: any) => uri;

export type PaginationResults<T> = {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results: T[];
};

export const prepareHeaders = (headers: Headers) => {
  try {
    const state = store.getState() as RootState;
    const token = state?.user?.token;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  } catch (e) {
    // ignore
  }
  return headers;
};
export type AnyQuery<T> = { [key: string]: T };

type AnyValue = string | number | boolean;

export function QueryUrl(
  baseUrl: string,
  additionalSearchQuery: AnyQuery<AnyValue>
) {
  // console.log("base Url", baseUrl);
  if (additionalSearchQuery) {
    for (const key of Object.keys(additionalSearchQuery)) {
      const val = additionalSearchQuery[key];
      if (Array.isArray(val)) {
        if (val.length > 0) {
          const string = val.map((v) => `${key}=${v}`).join("&");
          if (baseUrl.includes("?")) {
            baseUrl += string;
          } else {
            baseUrl += `?${string}`;
          }
        }
      } else if (typeof val === "boolean") {
        if (baseUrl.includes("?")) {
          baseUrl += `&${key}=${val}`;
        } else {
          baseUrl += `?${key}=${val}`;
        }
      } else if (val) {
        if (baseUrl.includes("?")) {
          baseUrl += `&${key}=${val}`;
        } else {
          baseUrl += `?${key}=${val}`;
        }
      }
    }
  }
  return baseUrl;
}

export function makeid(length: number) {
  let result = "";
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;
  for (let i = 0; i < length; i += 1) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

export async function getFile2(file: string) {
  let parts = file.split("/");
  const filename = parts[parts.length - 1];
  parts = filename.split(".");

  return {
    uri: file,
    name: `${makeid(60)}.${parts[parts.length - 1]}`,
    type: "multipart/form-data",
  };
}

export async function getFile(file: string) {
  try {
    console.log("🔍 [getFile] Traitement du fichier:", file);
    
    // Validation préalable du fichier
    const validation = validateFile(file);
    if (!validation.valid) {
      throw new Error(`Fichier invalide: ${validation.error}`);
    }
    
    if (Platform.OS === "web") {
      console.log("🔍 [getFile] Plateforme web détectée");
      
      // Vérifier si c'est une URL blob
      if (file.startsWith('blob:')) {
        console.log("🔍 [getFile] URL blob détectée, conversion en File");
        return await blobToFile(file);
      }
      
      // Vérifier si c'est une data URL base64
      if (file.startsWith('data:')) {
        console.log("🔍 [getFile] Data URL base64 détectée");
        return base64ToFile(file);
      }
      
      // Pour les autres cas (URI normales), les convertir en File via fetch
      console.log("🔍 [getFile] URI normale détectée, conversion en File");
      try {
        const response = await fetch(file);
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        const blob = await response.blob();
        
        // Déterminer l'extension basée sur le type MIME ou l'URL
        let ext = "jpg"; // Par défaut
        if (blob.type.includes("image/png")) {
          ext = "png";
        } else if (blob.type.includes("image/jpeg") || blob.type.includes("image/jpg")) {
          ext = "jpg";
        } else if (blob.type.includes("image/gif")) {
          ext = "gif";
        } else if (blob.type.includes("image/webp")) {
          ext = "webp";
        }
        
        const fileName = `image_${Date.now()}.${ext}`;
        const fileObject = new File([blob], fileName, { type: blob.type || 'image/jpeg' });
        
        console.log("✅ [getFile] File créé avec succès:", fileObject.name, fileObject.type, fileObject.size);
        return fileObject;
      } catch (error) {
        console.error("❌ [getFile] Erreur lors de la conversion de l'URI:", error);
        // Fallback : retourner un objet simple (peut ne pas fonctionner pour l'upload)
        return {
          uri: file,
          name: `file_${Date.now()}`,
          type: "multipart/form-data",
        };
      }
    }
    
    let parts = file.split("/");
    const filename = parts[parts.length - 1];
    parts = filename.split(".");

    const extension = parts[parts.length - 1];

    const getResult = (file: string) => {
      return {
        uri: file,
        name: `${makeid(60)}.${extension}`,
        type: "multipart/form-data",
      };
    };
    const isPng = extension.toLowerCase() === "png";
    if (isPng) {
      return getResult(file);
    }
    try {
      const result = await Image.compress(file, {
        progressDivider: 10,
        downloadProgress: (progress: number) => {
          console.log("downloadProgress: ", progress);
        },
      });
      if (result.includes("file:")) {
        try {
          const rp = await getRealPath(result, "image");
          return getResult(rp);
        } catch (ex) {
          return getResult(result);
        }
      } else {
        return getResult(result);
      }
    } catch (ex) {
      return getResult(file);
    }
  } catch (error) {
    console.error("❌ [getFile] Erreur générale:", error);
    
    // En cas d'erreur, essayer de retourner un objet de base
    const fallbackName = `file_${Date.now()}`;
    return {
      uri: file,
      name: fallbackName,
      type: "multipart/form-data",
    };
  }
}
/**
 * Convertit une URL blob en objet File
 */
async function blobToFile(blobUrl: string): Promise<File> {
  try {
    console.log("🔍 [blobToFile] Conversion de l'URL blob:", blobUrl);
    
    // Récupérer le blob depuis l'URL
    const response = await fetch(blobUrl);
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    const blob = await response.blob();
    console.log("🔍 [blobToFile] Blob récupéré:", blob.type, blob.size);
    
    // Déterminer l'extension basée sur le type MIME
    let ext = "bin";
    if (blob.type.includes("image/png")) {
      ext = "png";
    } else if (blob.type.includes("image/jpeg") || blob.type.includes("image/jpg")) {
      ext = "jpg";
    } else if (blob.type.includes("application/pdf")) {
      ext = "pdf";
    } else if (blob.type.includes("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")) {
      ext = "xlsx";
    } else if (blob.type.includes("application/vnd.ms-excel")) {
      ext = "xls";
    } else if (blob.type.includes("text/")) {
      ext = "txt";
    }
    
    // Créer le nom de fichier
    const fileName = `file_${Date.now()}.${ext}`;
    
    // Créer l'objet File
    const file = new File([blob], fileName, { type: blob.type });
    
    console.log("✅ [blobToFile] File créé avec succès:", file.name, file.type, file.size);
    
    return file;
  } catch (error) {
    console.error("❌ [blobToFile] Erreur lors de la conversion:", error);
    throw new Error(`Erreur de conversion blob: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function base64ToFile(base64String: string) {
  try {
    // Vérifier si la chaîne est valide
    if (!base64String || typeof base64String !== 'string') {
      throw new Error('Base64 string is invalid or empty');
    }

    // Split the base64 string to remove the data URL part if present
    const arr = base64String.split(",");
    
    // Vérifier si nous avons au moins une partie base64
    if (arr.length < 2) {
      throw new Error('Invalid base64 format - missing data part');
    }

    const mime = arr?.[0]?.match?.(/:(.*?);/)?.[1]; // Get the MIME type
    const base64Data = arr[1];
    
    // Vérifier si la partie base64 existe et n'est pas vide
    if (!base64Data || base64Data.trim() === '') {
      throw new Error('Base64 data part is empty');
    }

    // Nettoyer la chaîne base64 (supprimer les caractères non valides)
    const cleanBase64 = base64Data.replace(/[^A-Za-z0-9+/=]/g, '');
    
    // Vérifier la longueur (doit être un multiple de 4)
    if (cleanBase64.length % 4 !== 0) {
      throw new Error('Invalid base64 string length');
    }

    // Vérifier si la chaîne contient uniquement des caractères base64 valides
    const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
    if (!base64Regex.test(cleanBase64)) {
      throw new Error('Invalid base64 characters found');
    }

    const bstr = atob(cleanBase64); // Decode the base64 string
    let n = bstr.length;
    const u8arr = new Uint8Array(n); // Create a byte array

    // Convert the decoded data to binary
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    
    let ext = "png";
    if (
      mime === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      ext = "xlsx";
    } else if (mime === "application/vnd.ms-excel") {
      ext = "xls";
    } else if (mime === "application/pdf") {
      ext = "pdf";
    }
    
    console.log("✅ Base64 décodé avec succès:", mime, ext);
    
    // Create a File object from the byte array
    const name = `${Date.now()}.${ext}`;

    return new File([u8arr], name, { type: mime });
  } catch (error) {
    console.error("❌ Erreur lors du décodage base64:", error);
    console.error("❌ Chaîne base64 problématique:", base64String?.substring(0, 100) + "...");
    
    // Relancer l'erreur avec plus de contexte
    throw new Error(`Erreur de décodage base64: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Valide si une chaîne est un base64 valide
 */
export function isValidBase64(str: string): boolean {
  try {
    if (!str || typeof str !== 'string') return false;
    
    // Si c'est une data URL, extraire la partie base64
    const base64Data = str.includes(',') ? str.split(',')[1] : str;
    
    if (!base64Data) return false;
    
    // Nettoyer et vérifier
    const cleanBase64 = base64Data.replace(/[^A-Za-z0-9+/=]/g, '');
    
    if (cleanBase64.length % 4 !== 0) return false;
    
    const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
    if (!base64Regex.test(cleanBase64)) return false;
    
    // Test de décodage
    atob(cleanBase64);
    return true;
  } catch {
    return false;
  }
}

/**
 * Valide un fichier avant traitement
 */
export function validateFile(file: any): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: "Aucun fichier fourni" };
  }
  
  if (typeof file === 'string') {
    // Vérifier si c'est un base64 valide (pour le web)
    if (Platform.OS === "web" && file.startsWith('data:')) {
      if (!isValidBase64(file)) {
        return { valid: false, error: "Format base64 invalide" };
      }
    }
    // Vérifier si c'est une URL blob valide
    else if (Platform.OS === "web" && file.startsWith('blob:')) {
      // Les URLs blob sont généralement valides si elles commencent par blob:
      return { valid: true };
    }
  } else if (file && typeof file === 'object') {
    // Vérifier l'objet fichier
    if (!file.uri) {
      return { valid: false, error: "URI du fichier manquante" };
    }
    
    if (Platform.OS === "web" && file.uri.startsWith('data:') && !isValidBase64(file.uri)) {
      return { valid: false, error: "Format base64 invalide dans l'URI" };
    }
    
    if (Platform.OS === "web" && file.uri.startsWith('blob:')) {
      // Les URLs blob sont généralement valides si elles commencent par blob:
      return { valid: true };
    }
  }
  
  return { valid: true };
}

export function getFileName(file: string) {
  let parts = file.split("/");
  const filename = parts[parts.length - 1];
  return filename;
}

export function getErrorMessage(
  error: FetchBaseQueryError | SerializedError,
  defaultMessage?: string
) {
  console.log("error response", error);
  if ("data" in error) {
    const { status, data } = error as {
      data: { message?: string };
      status: number;
    };
    if (data?.message) return data?.message;
    const message =
      defaultMessage ?? "Une erreur est survenue lors de l'opération";
    return `${message}\nstatus: ${status}`;
  }
  if ("message" in error) {
    const { message, code, name } = error;
    return `${message}\ncode: ${code}, name: ${name}`;
  }
  return defaultMessage ?? "Une erreur est survenue lors de l'opération";
}
export function getFN(user: User) {
  return `${user?.prenom} ${user?.nom}`;
}

export type GroupedByDate<T> = {
  title: string;
  data: T[];
};

// export function groupeByDate<T>(data: T[], field: keyof T) {
//   const dates = Array.from(
//     new Set(data.map((item) => getDateLabel(item[field] as string)))
//   ) as string[];
//   const finalData: GroupedByDate<T>[] = [];
//   for (const date of dates) {
//     finalData.push({
//       title: date,
//       data: data.filter((item) => getDateLabel(item[field] as string) === date),
//     });
//   }
//   return finalData;
// }

export function groupeByDate<
  T extends { date_de_reception?: string; created_at: string }
>(data: T[], field: keyof T) {
  // Trier les données par date de réception ou created_at en ordre décroissant
  const sortedData = [...data].sort((a, b) => {
    const dateA = new Date(a.date_de_reception || a.created_at);
    const dateB = new Date(b.date_de_reception || b.created_at);
    return dateB.getTime() - dateA.getTime();
  });

  const dates = Array.from(
    new Set(
      sortedData.map((item) => {
        const dateToUse = item.date_de_reception || item[field as keyof T];
        return getDateLabel(dateToUse as string);
      })
    )
  ) as string[];

  const finalData: GroupedByDate<T>[] = [];

  for (const date of dates) {
    finalData.push({
      title: date,
      data: sortedData.filter((item) => {
        const dateToUse = item.date_de_reception || item[field as keyof T];
        return getDateLabel(dateToUse as string) === date;
      }),
    });
  }

  return finalData;
}
export function getAvatar(item?: {
  avatar?: string;
  prenom: string;
  nom: string;
  proprietaire?: {
    avatar?: string;
  };
}) {
  if (!item) return ``;

  // Si l'utilisateur a un propriétaire (gérant), utiliser l'avatar du propriétaire
  if (
    item?.proprietaire?.avatar &&
    !item.proprietaire.avatar.includes("avatars/default.png")
  ) {
    return ApiUrl + item.proprietaire.avatar;
  }

  // Sinon, utiliser l'avatar de l'utilisateur lui-même
  if (item?.avatar && !item.avatar.includes("avatars/default.png"))
    return ApiUrl + item.avatar;

  return ``;
}

export function getCatImage(item?: Category | SubCategory) {
  if (item?.images && !item.images.includes("default.png"))
    return { uri: ApiUrl + item.images };

  return require("../../assets/icon.png");
}

export function getProductImage(item?: Product) {
  if (item?.type === "taille_unique") {
    if (item.images?.length > 0) {
      return { uri: ApiUrl + item.images[0].image };
    }
  } else if (item && isVarSize(item?.type)) {
    const filtred = item.variations.filter((f) => f.images.length > 0);
    if (filtred.length > 0) {
      return { uri: ApiUrl + filtred[0].images[0].image };
    }
  }
  return require("../../assets/icon.png");
}

export function getImageOrNull(image?: string) {
  if (!image) return null;
  if (image && !image.includes("default.png")) return ApiUrl + image;

  return null;
}

export function getFullName(item?: Partial<User>) {
  return `${item?.prenom} ${item?.nom}`;
}

export function useQuery<T>(initParams: T) {
  const [query, setQuery] = useState(initParams);
  return { query, setQuery };
}

type CommonType = { id: number };

export function usePaginatedQuery<dataT extends CommonType, paramsT>(
  query: any,
  params: paramsT
) {
  type QueryResults = {
    data?: PaginationResults<dataT>;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    refetch: () => void;
  };
  const [items, setItems] = useState<dataT[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);

  useEffect(() => {
    setPage(1);
    setHasNext(false);
    // Ne pas vider les items immédiatement pour éviter le flash "Aucune commande"
    // Les items seront mis à jour quand les nouvelles données arrivent
  }, [params]);

  const { data, isLoading, isFetching, refetch, isError } = query({
    ...params,
    page: 1,
    limit: page * (isTablet() ? 24 : 12),
  }) as QueryResults;

  useEffect(() => {
    if (data) {
      const { next, results } = data;
      if (results) {
        setItems(results);
      }
      setHasNext(!!next);
    }
  }, [data]);

  const fetchMore = useCallback(() => {
    if (hasNext) {
      setPage((old) => old + 1);
      setHasNext(false);
    }
  }, [hasNext]);

  return {
    loading: isLoading,
    fetching: isFetching,
    data: items,
    fetchMore,
    refetch: refetch,
    isError,
    count: data?.count ?? 0,
  };
}
