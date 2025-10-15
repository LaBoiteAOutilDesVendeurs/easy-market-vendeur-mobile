import { Platform } from "react-native";
import { create } from "zustand";
import { useAppDispatch } from "../redux/root";
import { expenseService, IExpenseAPI } from "../services/expenseService";
import {
    useCreateExpenseMutation,
    useDeleteExpenseMutation,
    useUpdateExpenseMutation,
} from "../utils/api/cc";
import { OrderApi } from "../utils/api/order.api";

export interface Expense {
  id: number;
  slug: string;
  title: string;
  amount: string;
  type: string;
  custom_type?: string;
  effective_type?: string;
  paymentMethod: string;
  file: string | null;
  date: string;
  created_at?: string;
  updated_at?: string;
  date_ajout_personnalise: string;
  vendeur_nom?: string;
  vendeur_prenom?: string;
  modified_by_nom?: string;
  modified_by_prenom?: string;
}

export type ExpenseFormData = {
  title: string;
  amount: string;
  type: string;
  custom_type?: string;
  paymentMethod: string;
  file: any;
  date_ajout: string;
  date_ajout_personnalise: string;
};

interface ExpenseStore {
  expenses: Expense[];
  loading: boolean;
  error: string | null;
  lastUpdate: string;
  fetchExpenses: () => Promise<Expense[]>;
  addExpense: (
    expense: ExpenseFormData
  ) => Promise<{ success: boolean; error?: any }>;
  deleteExpense: (id: number) => Promise<{ success: boolean; error?: any }>;
  updateExpense: (
    id: number,
    expense: ExpenseFormData
  ) => Promise<{ success: boolean; error?: any }>;
}

// Fonction pour préparer le fichier selon la plateforme
const prepareFileForAPI = (file: any) => {
  if (!file) return null;

  console.log("Préparation du fichier:", file);

  // Si c'est déjà un objet File (web), le retourner tel quel
  if (Platform.OS === 'web' && file instanceof File) {
    console.log("Fichier web détecté (File):", file.name, file.type);
    return file;
  }

  // Si c'est un objet avec uri (mobile natif)
  if (file && file.uri) {
    console.log("Fichier mobile détecté (uri):", file.uri);
    return {
      uri: file.uri,
      type: file.type || 'image/jpeg',
      name: file.name || `image_${Date.now()}.jpg`,
    };
  }

  // Si c'est un objet blob ou autre format web
  if (Platform.OS === 'web' && file && typeof file === 'object') {
    console.log("Fichier web objet détecté:", file);
    
    // Si c'est un objet avec blob et name (format personnalisé)
    if (file.blob && file.name) {
      console.log("Création d'un File à partir du blob");
      return new File([file.blob], file.name, { type: file.type || 'image/jpeg' });
    }
    
    // Si c'est un objet avec des propriétés de type File mais pas instance de File
    if (file.name && file.size !== undefined) {
      console.log("Objet de type File détecté");
      return file;
    }
  }

  console.log("Fichier retourné tel quel:", file);
  return file;
};

const mapApiToExpense = (apiExpense: IExpenseAPI): Expense | null => {
  // Vérifications de base pour s'assurer qu'on a des données valides
  if (!apiExpense || !apiExpense.id) {
    console.warn("API Expense invalide reçu:", apiExpense);
    return null;
  }

  // S'assurer qu'on a au moins une date valide
  const primaryDate = apiExpense.created_at || new Date().toISOString();
  const customDate = apiExpense.date_ajout_personnalise || primaryDate;

  return {
    id: apiExpense.id,
    slug: apiExpense.slug || `expense-${apiExpense.id}`,
    title: apiExpense.title || "dépense sans titre",
    amount: apiExpense.amount || "0",
    type: apiExpense.type || "autre",
    custom_type: apiExpense.custom_type,
    effective_type: apiExpense.effective_type,
    paymentMethod: apiExpense.payment_method || "especes",
    file: apiExpense.file,
    date: primaryDate,
    updated_at: apiExpense.updated_at,
    date_ajout_personnalise: customDate,
    vendeur_nom: apiExpense.vendeur_nom,
    vendeur_prenom: apiExpense.vendeur_prenom,
    modified_by_nom: apiExpense.modified_by_nom,
    modified_by_prenom: apiExpense.modified_by_prenom,
  };
};

export const useExpenseStore = create<ExpenseStore>((set, get) => ({
  expenses: [],
  loading: false,
  error: null,
  lastUpdate: new Date().toISOString(),

  fetchExpenses: async () => {
    set({ loading: true, error: null });
    try {
      const apiExpenses = await expenseService.getAllExpenses();
      // console.log("Dépenses reçues:", apiExpenses);
      const expenses = apiExpenses
        .map(mapApiToExpense)
        .filter((expense): expense is Expense => expense !== null); // Filtrer les null
      set({ expenses, loading: false });
      return expenses;
    } catch (error) {
      console.error("Erreur dans le store:", error);
      set({
        error: "Erreur lors du chargement des dépenses",
        loading: false,
        expenses: [],
      });
      return [];
    }
  },

  addExpense: async (expense: ExpenseFormData) => {
    try {
      console.log("Données reçues dans addExpense:", {
        ...expense,
        file: expense.file ? "Fichier présent" : "Pas de fichier"
      });

      const preparedFile = prepareFileForAPI(expense.file);
      console.log("Fichier préparé:", preparedFile);

      const response = await expenseService.createExpense({
        title: expense.title,
        amount: expense.amount,
        type: expense.type,
        custom_type: expense.type === "autre" ? expense.custom_type || "" : "",
        payment_method: expense.paymentMethod,
        file: preparedFile,
        date_ajout_personnalise: expense.date_ajout_personnalise,
      });

      const newExpense = mapApiToExpense(response);
      
      if (newExpense) {
        set((state) => ({
          expenses: [newExpense, ...state.expenses],
          lastUpdate: new Date().toISOString(),
        }));
      } else {
        console.error("🚨 Impossible de mapper la nouvelle expense");
        return { success: false, error: "Erreur de mapping des données" };
      }

      return { success: true };
    } catch (error) {
      console.error("Erreur lors de l'ajout de la dépense:", error);
      return { success: false, error };
    }
  },

  deleteExpense: async (id: number) => {
    try {
      const expense = get().expenses.find((e) => e.id === id);
      if (!expense) throw new Error("Dépense non trouvée");

      await expenseService.deleteExpense(expense.slug);

      set((state) => ({
        expenses: state.expenses.filter((e) => e.id !== id),
        lastUpdate: new Date().toISOString(), // Mettez à jour la date
      }));

      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  },

  updateExpense: async (id: number, expense: ExpenseFormData) => {
    try {
      const currentExpense = get().expenses.find((e) => e.id === id);
      if (!currentExpense) {
        throw new Error("Dépense non trouvée");
      }

      console.log("Données reçues dans updateExpense:", {
        ...expense,
        file: expense.file ? "Fichier présent" : "Pas de fichier"
      });

      const preparedFile = prepareFileForAPI(expense.file);
      console.log("Fichier préparé pour update:", preparedFile);

      const response = await expenseService.updateExpense(currentExpense.slug, {
        title: expense.title,
        amount: expense.amount,
        type: expense.type,
        // Correction : on envoie null si ce n'est pas 'autre' pour forcer la suppression côté back
        custom_type: expense.type === "autre" ? expense.custom_type || "" : "",
        payment_method: expense.paymentMethod,
        file: preparedFile,
        date_ajout_personnalise: expense.date_ajout_personnalise,
      });

      const updatedExpense = mapApiToExpense(response);
      
      if (updatedExpense) {
        set((state) => ({
          expenses: state.expenses.map((exp) =>
            exp.id === id ? updatedExpense : exp
          ),
          lastUpdate: new Date().toISOString(), // Mettez à jour la date
        }));
      } else {
        console.error("🚨 Impossible de mapper l'expense modifiée");
        return { success: false, error: "Erreur de mapping des données" };
      }

      return { success: true };
    } catch (error) {
      console.error("Erreur lors de la modification de la dépense:", error);
      return { success: false, error };
    }
  },
}));

// Hook personnalisé pour utiliser les mutations RTK Query avec invalidation automatique du dashboard
export const useExpenseMutations = () => {
  const [createExpense] = useCreateExpenseMutation();
  const [updateExpense] = useUpdateExpenseMutation();
  const [deleteExpense] = useDeleteExpenseMutation();
  const dispatch = useAppDispatch();

  const { expenses, fetchExpenses } = useExpenseStore();

  // Fonction pour forcer le rechargement du dashboard
  const invalidateDashboard = () => {
    try {
      // Invalider manuellement le cache du dashboard
      dispatch(OrderApi.util.invalidateTags(["dashboard"]));
    } catch (error) {
      console.log("Erreur lors de l'invalidation du dashboard:", error);
    }
  };

  const addExpenseWithInvalidation = async (expense: ExpenseFormData) => {
    try {
      console.log("addExpenseWithInvalidation - Données reçues:", {
        ...expense,
        file: expense.file ? "Fichier présent" : "Pas de fichier"
      });

      const preparedFile = prepareFileForAPI(expense.file);
      console.log("addExpenseWithInvalidation - Fichier préparé:", preparedFile);

      // Utiliser le service direct pour la création
      const result = await expenseService.createExpense({
        title: expense.title,
        amount: expense.amount,
        type: expense.type,
        custom_type: expense.type === "autre" ? expense.custom_type || "" : "",
        payment_method: expense.paymentMethod,
        file: preparedFile,
        date_ajout_personnalise: expense.date_ajout_personnalise,
      });

      if (result) {
        // Mettre à jour le store local
        const newExpense = mapApiToExpense(result);
        if (newExpense) {
          useExpenseStore.setState((state) => ({
            expenses: [newExpense, ...state.expenses],
            lastUpdate: new Date().toISOString(),
          }));

          // Invalider manuellement le cache du dashboard
          invalidateDashboard();

          return { success: true };
        } else {
          console.error("🚨 Impossible de mapper la nouvelle expense");
          return { success: false, error: "Erreur de mapping des données" };
        }
      }
      return { success: false, error: "Erreur lors de la création" };
    } catch (error) {
      console.error("Erreur lors de l'ajout de la dépense:", error);
      return { success: false, error };
    }
  };

  const updateExpenseWithInvalidation = async (
    id: number,
    expense: ExpenseFormData
  ) => {
    try {
      const currentExpense = expenses.find((e) => e.id === id);
      if (!currentExpense) {
        throw new Error("Dépense non trouvée");
      }

      console.log("updateExpenseWithInvalidation - Données reçues:", {
        ...expense,
        file: expense.file ? "Fichier présent" : "Pas de fichier"
      });

      const preparedFile = prepareFileForAPI(expense.file);
      console.log("updateExpenseWithInvalidation - Fichier préparé:", preparedFile);

      // Utiliser le service direct pour la mise à jour
      const result = await expenseService.updateExpense(currentExpense.slug, {
        title: expense.title,
        amount: expense.amount,
        type: expense.type,
        custom_type: expense.type === "autre" ? expense.custom_type || "" : "",
        payment_method: expense.paymentMethod,
        file: preparedFile,
        date_ajout_personnalise: expense.date_ajout_personnalise,
      });

      if (result) {
        // Mettre à jour le store local
        const updatedExpense = mapApiToExpense(result);
        if (updatedExpense) {
          useExpenseStore.setState((state) => ({
            expenses: state.expenses.map((exp: Expense) =>
              exp.id === id ? updatedExpense : exp
            ),
            lastUpdate: new Date().toISOString(),
          }));

          // Invalider manuellement le cache du dashboard
          invalidateDashboard();

          return { success: true };
        } else {
          console.error("🚨 Impossible de mapper l'expense modifiée");
          return { success: false, error: "Erreur de mapping des données" };
        }
      }
      return { success: false, error: "Erreur lors de la modification" };
    } catch (error) {
      console.error("Erreur lors de la modification de la dépense:", error);
      return { success: false, error };
    }
  };

  const deleteExpenseWithInvalidation = async (id: number) => {
    try {
      const expense = expenses.find((e) => e.id === id);
      if (!expense) throw new Error("Dépense non trouvée");

      // Utiliser le service direct pour la suppression
      await expenseService.deleteExpense(expense.slug);

      // Mettre à jour le store local
      useExpenseStore.setState((state) => ({
        expenses: state.expenses.filter((e) => e.id !== id),
        lastUpdate: new Date().toISOString(),
      }));

      // Invalider manuellement le cache du dashboard
      invalidateDashboard();

      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  };

  return {
    addExpense: addExpenseWithInvalidation,
    updateExpense: updateExpenseWithInvalidation,
    deleteExpense: deleteExpenseWithInvalidation,
    fetchExpenses,
  };
};