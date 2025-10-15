import { Platform } from "react-native";
import { ApiUrl } from "../utils/api/URL";
import { getItem } from "../utils/userStorage";

export interface IExpenseAPI {
  id: number;
  slug: string;
  title: string;
  amount: string;
  type: string;
  custom_type?: string;
  effective_type?: string;
  payment_method: string;
  file: string | null;
  date_ajout_personnalise?: string;
  created_at: string;
  updated_at: string;
  deleted: string | null;
  vendeur_nom: string;
  vendeur_prenom: string;
  modified_by_nom?: string;
  modified_by_prenom?: string;
}

interface ExpenseFile {
  uri: string;
  type: string;
  name: string;
}

interface RNFile {
  uri: string;
  name: string;
  type: string;
}

export interface IExpenseCreate {
  title: string;
  amount: string;
  type: string;
  custom_type?: string;
  payment_method: string;
  file?: ExpenseFile | File | null;
  vendeur?: number;
  date_ajout_personnalise?: string;
}

class ExpenseService {
  private async getAuthHeaders(): Promise<Headers> {
    const auth = await getItem("auth");
    const headers = new Headers();
    if (auth?.token) {
      headers.set("Authorization", `Bearer ${auth.token}`);
    }
    headers.set("Accept", "application/json");
    return headers;
  }

  private formatFileUrl(fileUrl: string | null): string | null {
    if (!fileUrl) return null;
    if (fileUrl.startsWith("http")) {
      return fileUrl;
    }
    return `${ApiUrl}${fileUrl}`;
  }

  // Fonction pour gérer les fichiers selon la plateforme
  private async appendFileToFormData(
    formData: FormData,
    file: any,
    fieldName: string = "file"
  ) {
    if (!file) return;

    console.log("appendFileToFormData - Fichier reçu:", file);
    console.log("appendFileToFormData - Platform:", Platform.OS);

    if (Platform.OS === "web") {
      // Sur le web
      if (file instanceof File) {
        console.log("Web: Ajout d'un objet File natif");
        await formData.append(fieldName, file);
      } else if (
        file &&
        typeof file === "object" &&
        file.name &&
        file.size !== undefined
      ) {
        console.log("Web: Ajout d'un objet de type File");
        await formData.append(fieldName, file);
      } else if (file && file.uri) {
        console.log("Web: Conversion d'un objet avec uri vers File");

        // Vérifier si l'uri est une data URL
        if (file.uri.startsWith("data:")) {
          try {
            console.log("Web: Conversion d'une data URL vers File");
            // Convertir la data URL en blob
            const [header, data] = file.uri.split(",");
            
            // Vérifier que nous avons bien les deux parties
            if (!header || !data) {
              throw new Error("Format data URL invalide - parties manquantes");
            }
            
            const mimeMatch = header.match(/data:([^;]+)/);
            const mimeType = mimeMatch
              ? mimeMatch[1]
              : file.type || "image/jpeg";

            // Nettoyer et valider la partie base64
            const cleanData = data.replace(/[^A-Za-z0-9+/=]/g, '');
            
            if (cleanData.length % 4 !== 0) {
              throw new Error("Longueur base64 invalide");
            }
            
            const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
            if (!base64Regex.test(cleanData)) {
              throw new Error("Caractères base64 invalides");
            }

            // Décoder base64
            const binaryString = atob(cleanData);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }

            // Créer le blob et le file
            const blob = new Blob([bytes], { type: mimeType });
            const fileName = file.name || `file_${Date.now()}.${mimeType.split('/')[1] || 'bin'}`;
            const fileObject = new File([blob], fileName, { type: mimeType });

            console.log(
              "✅ Web: File créé avec succès:",
              fileObject.name,
              fileObject.type,
              fileObject.size
            );
            formData.append(fieldName, fileObject);
          } catch (error) {
            console.error(
              "❌ Erreur lors de la conversion de la data URL:",
              error
            );
            console.error("❌ Data URL problématique:", file.uri.substring(0, 100) + "...");
            // Fallback: essayer d'ajouter tel quel
            await formData.append(fieldName, file);
          }
        } else if (file.uri.startsWith("blob:")) {
          // Gestion des URLs blob
          try {
            console.log("Web: Conversion d'une URL blob vers File");
            const response = await fetch(file.uri);
            if (!response.ok) {
              throw new Error(`Erreur HTTP: ${response.status}`);
            }
            
            const blob = await response.blob();
            const fileName = file.name || `file_${Date.now()}.${blob.type.split('/')[1] || 'bin'}`;
            const fileObject = new File([blob], fileName, { type: blob.type });

            console.log(
              "✅ Web: File blob créé avec succès:",
              fileObject.name,
              fileObject.type,
              fileObject.size
            );
            formData.append(fieldName, fileObject);
          } catch (error) {
            console.error(
              "❌ Erreur lors de la conversion de l'URL blob:",
              error
            );
            console.error("❌ URL blob problématique:", file.uri.substring(0, 100) + "...");
            // Fallback: essayer d'ajouter tel quel
            await formData.append(fieldName, file);
          }
        } else {
          // Uri normale (pas une data URL ni blob)
          console.log("Web: Uri normale, ajout tel quel");
          await formData.append(fieldName, file);
        }
      } else {
        console.log("Web: Tentative d'ajout du fichier tel quel");
        await formData.append(fieldName, file);
      }
    } else {
      // Sur mobile (React Native)
      if (file && file.uri) {
        console.log("Mobile: Ajout d'un fichier avec uri");
        const fileData = {
          uri: file.uri,
          type: file.type || "image/jpeg",
          name: file.name || `image_${Date.now()}.jpg`,
        };
        formData.append(fieldName, fileData as any);
      } else {
        console.log("Mobile: Tentative d'ajout du fichier tel quel");
        await formData.append(fieldName, file);
      }
    }
  }

  async getAllExpenses(): Promise<IExpenseAPI[]> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${ApiUrl}/api/depenses/`, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.map((expense: IExpenseAPI) => ({
        ...expense,
        file: this.formatFileUrl(expense.file),
      }));
    } catch (error) {
      console.error("Erreur dans getAllExpenses:", error);
      throw error;
    }
  }

  async createExpense(data: IExpenseCreate) {
    const auth = await getItem("auth");
    if (!auth?.token || !auth?.user?.id) {
      throw new Error("Non autorisé");
    }

    console.log("createExpense - Données reçues:", {
      ...data,
      file: data.file ? "Fichier présent" : "Pas de fichier",
    });

    const formData = new FormData();

    formData.append("title", data.title);
    formData.append("amount", data.amount);
    formData.append("type", data.type);
    if (data.type === "autre" && data.custom_type) {
      formData.append("custom_type", data.custom_type);
    }
    formData.append("payment_method", data.payment_method);
    formData.append("vendeur", auth.user.id.toString());

    if (data.date_ajout_personnalise) {
      formData.append("date_ajout_personnalise", data.date_ajout_personnalise);
    }

    // Gestion du fichier avec la nouvelle fonction
    if (data.file) {
      await this.appendFileToFormData(formData, data.file, "file");
    }

    try {
      console.log("createExpense - Envoi de la requête");

      const headers: any = {
        Accept: "application/json",
        Authorization: `Bearer ${auth.token}`,
      };

      // Sur le web, ne pas définir Content-Type pour laisser le navigateur gérer multipart/form-data
      if (Platform.OS !== "web") {
        headers["Content-Type"] = "multipart/form-data";
      }

      const response = await fetch(`${ApiUrl}/api/depenses/`, {
        method: "POST",
        headers,
        body: formData,
      });

      console.log("createExpense - Statut de la réponse:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Erreur serveur:", errorData);
        throw new Error(JSON.stringify(errorData));
      }

      const result = await response.json();
      console.log("createExpense - Succès");
      return {
        ...result,
        file: this.formatFileUrl(result.file),
      };
    } catch (error) {
      console.error("Erreur dans createExpense:", error);
      throw error;
    }
  }

  async updateExpense(slug: string, data: IExpenseCreate) {
    const auth = await getItem("auth");
    if (!auth?.token) {
      throw new Error("Non autorisé");
    }

    console.log("updateExpense - Données reçues:", {
      ...data,
      file: data.file ? "Fichier présent" : "Pas de fichier",
    });

    const formData = new FormData();

    formData.append("title", data.title);
    formData.append("amount", data.amount);
    formData.append("type", data.type);

    if (data.type === "autre" && data.custom_type) {
      formData.append("custom_type", data.custom_type);
    }
    formData.append("payment_method", data.payment_method);
    if (data.date_ajout_personnalise) {
      formData.append("date_ajout_personnalise", data.date_ajout_personnalise);
    }

    // Gestion du fichier pour la mise à jour
    if (data.file === null) {
      formData.append("remove_file", "true");
    } else if (data.file) {
      await this.appendFileToFormData(formData, data.file, "file");
      formData.append("remove_file", "false");
    }

    try {
      console.log("updateExpense - Envoi de la requête");

      const headers: any = {
        Authorization: `Bearer ${auth.token}`,
        Accept: "application/json",
      };

      // Sur le web, ne pas définir Content-Type pour laisser le navigateur gérer multipart/form-data
      if (Platform.OS !== "web") {
        headers["Content-Type"] = "multipart/form-data";
      }

      const response = await fetch(`${ApiUrl}/api/depenses/${slug}/`, {
        method: "PUT",
        headers,
        body: formData,
      });

      console.log("updateExpense - Statut de la réponse:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server error response:", errorText);
        throw new Error(
          errorText || "Une erreur est survenue lors de la modification"
        );
      }

      const responseData = await response.json();
      console.log("updateExpense - Succès");
      return {
        ...responseData,
        file: this.formatFileUrl(responseData.file),
      };
    } catch (error) {
      console.error("Error in updateExpense:", error);
      throw error;
    }
  }

  async deleteExpense(slug: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(`${ApiUrl}/api/depenses/${slug}/`, {
      method: "DELETE",
      headers,
    });

    if (response.status !== 204) {
      throw new Error("Erreur lors de la suppression");
    }
  }
}

export const expenseService = new ExpenseService();
