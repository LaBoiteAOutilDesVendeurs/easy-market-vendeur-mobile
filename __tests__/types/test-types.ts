// Types manquants pour les tests qui ne sont pas dans le fichier types.ts principal

export interface TestOrder {
  id: number;
  slug: string;
  numero: string;
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  client: {
    nom: string;
    prenom: string;
    telephone: string;
    email: string;
    adresse: string;
  };
  items: any[];
  created_at: string;
  updated_at: string;
}

export interface TestProduct {
  id: number;
  slug: string;
  nom: string;
  description: string;
  prix_de_vente: number;
  prix_d_achat: number;
  quantite: number;
  images: any[];
  category: string;
  created_at: string;
  updated_at: string;
}

export interface TestCategory {
  id: number;
  slug: string;
  nom: string;
  description: string;
  image: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TestSubCategory {
  id: number;
  slug: string;
  nom: string;
  description: string;
  category: string;
  image: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TestPromotion {
  id: number;
  slug: string;
  nom: string;
  description?: string;
  pourcentage_remise: number;
  date_debut?: string;
  date_fin?: string;
  is_active: boolean;
  products: string[];
  created_at: string;
  updated_at: string;
}

// Types pour les formulaires de test
export interface TestOrderFormData {
  client: {
    nom: string;
    prenom: string;
    telephone: string;
    email: string;
    adresse: string;
  };
  items: any[];
  total: number;
  payment_type: string;
}

export interface TestProductFormData {
  nom?: string;
  description?: string;
  prix_de_vente?: number;
  prix_d_achat?: number;
  quantite?: number;
  category?: string;
  sous_category?: string;
  images?: any[];
}

export interface TestCategoryFormData {
  nom?: string;
  description?: string;
  image?: File | null;
  is_active?: boolean;
}

export interface TestSubCategoryFormData {
  nom?: string;
  description?: string;
  category?: string;
  image?: File | null;
  is_active?: boolean;
}

export interface TestPromotionFormData {
  nom?: string;
  description?: string;
  pourcentage_remise?: number;
  date_debut?: string;
  date_fin?: string;
  is_active?: boolean;
  products?: string[];
}

// Types pour les réponses d'API mockées
export interface MockApiResponse<T> {
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<T>;
  text?: () => Promise<string>;
}

export interface MockPaginationResults<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Types pour les erreurs de test
export interface TestValidationError {
  [field: string]: string[];
}

export interface TestApiError {
  error: string;
  details?: any;
}

// Types pour les hooks de test
export interface TestHookResult<T> {
  item: T | Montserrat;
  isLoading: boolean;
  error?: any;
}

// Types pour les query parameters de test
export interface TestProductQuery {
  slug: string;
  categorie?: string;
  sous_categorie?: string;
  q?: string;
  stock?: '1' | '0' | Montserrat;
}

export interface TestDashboardQuery {
  date_debut?: string;
  date_fin?: string;
  slug: string;
}

// Types pour les mutations de test
export interface TestUpdateRequest<T> {
  slug?: string;
  data: T;
}

export interface TestDeleteRequest {
  slug: string;
  orderSlug?: string;
}

// Types spécifiques aux dépenses pour les tests
export interface TestExpenseAPI {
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

export interface TestExpenseCreate {
  title: string;
  amount: string;
  type: string;
  custom_type?: string;
  payment_method: string;
  file?: File | null;
  vendeur?: number;
  date_ajout_personnalise?: string;
}

// Types pour les mocks Redux
export interface TestAuthState {
  token: string;
  user: {
    id: number;
    slug: string;
    nom: string;
    prenom: string;
  };
}

// Types pour les mocks de navigation
export interface TestRouterMock {
  back: jest.MockedFunction<() => void>;
  push: jest.MockedFunction<(path: string) => void>;
  replace: jest.MockedFunction<(path: string) => void>;
  navigate: jest.MockedFunction<(path: string) => void>;
}

// Types pour les configurations de test
export interface TestConfig {
  apiUrl: string;
  timeout: number;
  retries: number;
}

// Utilitaires de test
export type MockFunction<T extends (...args: any[]) => any> = jest.MockedFunction<T>;

export type PartialMock<T> = {
  [P in keyof T]?: T[P] extends (...args: any[]) => any ? MockFunction<T[P]> : T[P];
};

// Types pour les tests de validation
export interface ValidationTestCase<T> {
  input: T;
  expected: boolean;
  description: string;
}

export interface ErrorTestCase {
  mockResponse: Partial<Response>;
  expectedError: string | RegExp;
  description: string;
}