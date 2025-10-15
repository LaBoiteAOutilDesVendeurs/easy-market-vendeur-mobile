import { ReactElement } from "react";
import { TextStyle, ViewStyle } from "react-native";

export interface HeaderProps {
  leftIcon?: boolean;
  rightIcon?: boolean;
  title?: string;
  rightHeaderComponent?: ReactElement;
  leftHeaderComponent?: ReactElement;
  titleComponent?: ReactElement;
  containerStyle?: ViewStyle;
  leftIconColor?: string;
  titleStyle?: TextStyle;
  onLeftIconPress?: () => void;
  children?: React.ReactNode;
}

export type CurrentLocation = {
  latitude: number;
  longitude: number;
};

export type MessageContactFormData = {
  email: string;
  name: string;
  phone: string;
  subject?: string;
  message: string;
  user: number;
};

export type GooglePlaceData = {
  address: string;
  latitude: string;
  longitude: string;
  ville: string;
  region: string;
  country: string;
};

export type User = {
  id: number;
  slug: string;
  password: string;
  nom: string;
  prenom: string;
  devise: "XOF" | "EUR" | "USD";
  email: string;
  telephone: string;
  adresse: string;
  domaine: string;
  couleur: string;
  nom_de_la_boutique: string;
  longitude: string;
  latitude: string;
  user_type: "VENDEUR" | "ADMIN";
  avatar: string;
  token: string;
  is_active: boolean;
  best_seller: boolean;
  add_order: boolean;
  add_seller: boolean;
  stock_management: boolean;
  nb_vendeur_a_ajouter: number;
  ca: number;
  proprietaire: User;
  signature: string;
};

export type UserFormData = Partial<
  Omit<User, "proprietaire"> & { proprietaire: number }
>;

export type Auth = { user?: User; token?: string };

type Size = { id: number; qte: number };

export type OrderItem = {
  product: Product;
  qte: number;
  price: number;
  remise: number;
  sizes: Size[];
};

export type PaymentType =
  | "ORANGE_SN_API_CASH_OUT"
  | "WAVE"
  | "CASH"
  | "BANK_TRANSFER_SN_API_CASH_OUT"
  | "STRIPE"
  | "PAYONEER"
  | "paypal"
  | "chèque"
  | "money_flooz"
  | "tmoney"
  | "paygate"
  | "paytech";

export type ClientFormData = Pick<
  OrderFormData,
  | "email_client"
  | "telphone_client"
  | "informations_complementaires"
  | "telephone"
  | "nom_client"
  | "prenom_client"
  | "adresse"
> & {
  statut?: Order["statut"];
  date_de_reception?: string;
  usePhone?: boolean;
  useToday?: boolean;
  canale_acquisition?: string;
  canale_acquisition_text?: string;
};

export type OrderForm = {
  total: number;
  items: OrderItem[];
  client: ClientFormData;
  payment: PaymentType | "";
  remise: number;
};

export type SubCategory = {
  id: number;
  slug: string;
  nom: string;
  images: string;
  categorie: Category | number;
  souscategorie: SubCategory | number;
  is_archived: boolean;
  promotion?: Promotion;
};

export type SubCategoryFormData = Partial<
  Omit<
    SubCategory,
    "id" | "slug" | "categorie" | "souscategorie" | "promotion"
  > & {
    categorie: string | number;
    souscategorie: string | number;
    promotion: string | number | null;
  }
>;

export type Promotion = {
  id: number;
  slug: string;
  titre: string;
  taux: number;
  date_debut: string;
  date_fin: string;
  is_active: boolean;
  vendeur?: number;
};

export type PromotionFormData = Partial<
  Omit<Promotion, "id" | "slug" | "is_active" | "taux"> & {
    taux: string | number;
  }
>;

export type Category = {
  id: number;
  slug: string;
  nom: string;
  description: string;
  images: string;
  vendeur: number;
  is_archived: boolean;
  promotion?: Promotion;
};

export type Order = {
  id: number;
  user: User;
  slug: string;
  statut:
    | "NOUVELLE_COMMANDE"
    | "EN_COURS_DE_TRAITEMENT"
    | "EN_COURS_DE_LIVRAISON"
    | "LIVRE"
    | "ANNULE";
  montant_total: string | number;
  code_commande: string;
  reglements: Reglement[];
  mode_de_paiement: PaymentType;
  remise: string | number;
  montant_total_apres_remise: string | number;
  informations_complementaires: string;
  cout_de_revient_commande: string | number;
  canale_acquisition?: string;
  is_paid: boolean;
  devise: string;
  confirmation_client: boolean;
  transaction_intech_code: string;
  vendeur: number;
  gerant?: User;
  produits: OrderProduct[];
  paid_statut: "payée" | "non payée" | "partiellement payée";
  date_de_reception: string;
  created_at: string;
  nom_client: string;
  modified_by?: User;
  adresse: string;
  telephone: string;
  prenom_client: string;
  telphone_client: string;
  email_client: string;
  date_reglement?: string;
};

export type OrderProduct = {
  id: number;
  produit: Product;
  quantite: number;
  variations: Variation[];
  prix: string;
};

export type OrderProductFormData = {
  produit: number;
  quantite: number;
  variations?: number[];
  prix: string | number;
};

export type OrderFormData = Partial<
  Omit<Order, "id" | "slug" | "produits" | "user" | "gerant"> & {
    produits: OrderProductFormData[];
    user: number;
    gerant: number;
  }
> & { usePhone?: boolean; useToday?: boolean; created_at?: string };

export type Picture = {
  id: number;
  image: string;
};

export type CategoryFormData = Partial<
  Omit<Category, "id" | "slug" | "promotion"> & {
    promotion: string | number | null;
  }
>;

export type Variation = {
  id: number;
  slug: string;
  taille: string;
  couleur: string;
  quantite: string;
  seuil: string;
  active: boolean;
  produit: string | number;
  images: Picture[];
  initial_stock: string;
};

export type VariationFormData = Partial<
  Omit<Variation, "slug" | "images" | "id"> & {
    images: (string | Picture)[];
    id: string | number;
  }
>;

export type Product = {
  id: number;
  slug: string;
  nom: string;
  description: string;
  prix: string;
  cout_de_revient: string;
  type: "taille_unique" | "taille_variable" | "taille_unique_avec_couleur";
  seuil: string;
  stock: string;
  categorie: Category;
  sous_categorie: SubCategory | number;
  nbfoisvendu: number;
  nb_en_cours_de_traitement?: number;
  nb_nouvelle_commande?: number;
  nb_en_cours_de_livraison?: number;
  nb_livree_non_payee?: number;
  nb_livree?: number;
  vendeur: number;
  variations: Variation[];
  images: Picture[];
  is_archived: boolean;
  promotion?: Promotion;
  est_en_avant: boolean;
  created_at: string;
  updated_at: string;
  stock_management: boolean;
  initial_stock: string;
};

export type ProductFormData = Partial<
  Omit<
    Product,
    | "id"
    | "slug"
    | "images"
    | "categorie"
    | "sous_categorie"
    | "type"
    | "promotion"
  > & {
    images: (string | Picture)[];
    categorie: string | number;
    sous_categorie: string | number;
    promotion: string | number | null;
    type: Product["type"] | "";
  }
>;

// type CanalState = {
//   canale_acquisition: string;
//   total: number;
// };
type CanalState = {
  canal: string;
  chiffre_affaires: number;
  nombre_commandes: number;
  canale_acquisition: string;
  total: number;
};
export type Dashboard = {
  ca: number;
  encaissements: number;
  commande_en_cours: number;
  nb_nouvelle_commande?: number;
  total_produits: number;
  quantite_totale_stock: number;
  valeur_stock: number;
  depense: number;
  commandes_non_payees: number;
  orders: Order[];
  dix_meilleurs_produits: Product[];
  total_depenses: number;
  benefice_net: number;
  caisse: number;
  cout_total_produit: number;
  nb_commande_par_canale: CanalState[];
  chiffre_affaires: CanalState[];
  // nb_chiffre_affaire_par_canale: CanalState[];
  ca_par_canal: CanalState[];
};

export type NotificationData =
  | Order
  | {
      type: "depense";
      expense_id: number;
    }
  | {
      type: string;
      slug?: string;
      order_slug?: string;
      is_paid?: boolean;
      statut?: string;
      data?: Order; // Pour les notifications sérialisées
      [key: string]: any;
    };

export type Notification = {
  id: number;
  slug: string;
  content: string;
  data: NotificationData;
  notif_type: "commande" | "seuil" | "depense";
  read: boolean;
  receiver: any;
  created_at: string;
};

export type Reglement = {
  id: number;
  slug: string;
  intitule: string;
  montant: string;
  reste_a_payer: string;
  reference_transaction: string;
  mode_de_paiement: PaymentType;
  order: Order;
  created_at: string;
  date_reglement: string;
};

export type ReglementFormData = {
  order?: number;
  montant?: string | number;
  orderSlug?: string;
  mode_de_paiement?: string;
  reference_transaction?: string;
  date_reglement?: string;
  useToday?: boolean;
  // created_at?: string;
};

export type Invoice = {
  numero?: string;
  date_facture: string;
  date_echeance: string;
  facture?: string;
  order: number;
};

export type SellerItem = {
  email: string;
  password: string;
  user: User;
};

export type ImportProductsFormData = {
  fichier: string;
  vendeur: number;
  categorie: string;
  promotion: string;
  sous_categorie: string;
};

// Mise à jour des types
export interface ChiffreAffaire {
  montant: number | string;
  periode: string;
}

export interface StatData {
  chiffre_affaires?: ChiffreAffaire[];
  data: number[];
}
export interface StatPeriod {
  label: string;
  data: number[];
  labels: string[];
  // ca?: number | number[];
}

export interface StatsVendeur {
  jour: StatPeriod;
  semaine: StatPeriod;
  mois: StatPeriod;
  année: StatPeriod;
}

export const isOrderData = (data: any): data is Order => {
  return data && (data.slug || data.order_slug || data.code_commande);
};
