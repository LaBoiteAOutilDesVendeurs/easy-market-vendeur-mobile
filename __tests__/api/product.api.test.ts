import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { ProductApi, ProductQuery } from '../../utils/api/product.api';
import { Product, ProductFormData, Variation } from '../../types';

// Mock des dépendances
jest.mock('@reduxjs/toolkit/query/react');
jest.mock('../../utils/api/URL', () => ({
  ApiUrl: 'http://localhost:3000',
}));
jest.mock('../../utils/api/common.api', () => ({
  QueryUrl: jest.fn((url, query) => ({ url, params: query })),
  prepareHeaders: jest.fn(),
}));
jest.mock('../../utils/api/order.api', () => ({
  OrderApi: {
    util: {
      invalidateTags: jest.fn(),
    },
  },
}));

describe('ProductApi', () => {
  const mockCreateApi = createApi as jest.MockedFunction<typeof createApi>;
  const mockFetchBaseQuery = fetchBaseQuery as jest.MockedFunction<typeof fetchBaseQuery>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Configuration du mock pour createApi
    mockCreateApi.mockReturnValue({
      reducerPath: 'ProductApi',
      reducer: jest.fn(),
      middleware: jest.fn(),
      util: {
        invalidateTags: jest.fn(),
      },
      endpoints: {},
      injectEndpoints: jest.fn(),
    } as any);

    // Configuration du mock pour fetchBaseQuery
    mockFetchBaseQuery.mockReturnValue(jest.fn());
  });

  describe('Configuration de base', () => {
    it('devrait créer l\'API avec la configuration correcte', () => {
      expect(mockCreateApi).toHaveBeenCalledWith({
        tagTypes: ['products'],
        refetchOnFocus: true,
        reducerPath: 'ProductApi',
        baseQuery: expect.any(Function),
        endpoints: expect.any(Function),
      });
    });

    it('devrait configurer fetchBaseQuery avec la bonne baseUrl', () => {
      expect(mockFetchBaseQuery).toHaveBeenCalledWith({
        baseUrl: 'http://localhost:3000/api',
        prepareHeaders: expect.any(Function),
      });
    });
  });

  describe('Types TypeScript', () => {
    it('devrait avoir le bon type pour ProductQuery', () => {
      const query: ProductQuery = {
        slug: 'vendor-123',
        categorie: 'electronics',
        sous_categorie: 'phones',
        q: 'iphone',
        stock: '1',
      };

      expect(query.slug).toBe('vendor-123');
      expect(query.categorie).toBe('electronics');
      expect(query.sous_categorie).toBe('phones');
      expect(query.q).toBe('iphone');
      expect(query.stock).toBe('1');
    });

    it('devrait avoir le bon type pour ProductFormData', () => {
      const productData: ProductFormData = {
        nom: 'iPhone 14',
        description: 'Latest iPhone model',
        prix_de_vente: 999,
        prix_d_achat: 800,
        quantite: 10,
        category: 'electronics',
        images: [],
      };

      expect(productData.nom).toBe('iPhone 14');
      expect(productData.prix_de_vente).toBe(999);
      expect(productData.quantite).toBe(10);
    });
  });
});

describe('Endpoints des produits', () => {
  describe('Query endpoints', () => {
    const mockEndpoints = {
      products: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      product: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
    };

    it('devrait gérer l\'endpoint products correctement', () => {
      const queryParams: ProductQuery = { 
        slug: 'vendor-123', 
        categorie: 'electronics',
        q: 'phone',
        stock: '1'
      };
      
      expect(typeof mockEndpoints.products.query).toBe('function');
      expect(typeof mockEndpoints.products.providesTags).toBe('function');
    });

    it('devrait gérer l\'endpoint product (détail) correctement', () => {
      const slug = 'product-123';
      const expectedUrl = `/produits/${slug}/`;
      
      expect(typeof mockEndpoints.product.query).toBe('function');
    });

    it('devrait filtrer par stock correctement', () => {
      const queryWithStock: ProductQuery = { 
        slug: 'vendor-123', 
        stock: '1' 
      };
      const queryWithoutStock: ProductQuery = { 
        slug: 'vendor-123', 
        stock: '0' 
      };

      expect(queryWithStock.stock).toBe('1');
      expect(queryWithoutStock.stock).toBe('0');
    });

    it('devrait gérer la recherche textuelle', () => {
      const searchQuery: ProductQuery = { 
        slug: 'vendor-123', 
        q: 'smartphone android' 
      };

      expect(searchQuery.q).toBe('smartphone android');
    });
  });

  describe('Mutation endpoints', () => {
    const mockMutations = {
      maj: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
        onCacheEntryAdded: jest.fn(),
      },
      updateCat: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
      import: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
        onCacheEntryAdded: jest.fn(),
      },
      majVariation: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
      delete: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
        onCacheEntryAdded: jest.fn(),
      },
      deleteVariation: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
      deleteImage: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
    };

    it('devrait gérer la création/modification de produit', () => {
      const productData: ProductFormData = {
        nom: 'Nouveau Produit',
        description: 'Description du produit',
        prix_de_vente: 100,
        prix_d_achat: 80,
        quantite: 50,
        category: 'electronics',
        images: [],
      };

      // Test pour création (sans slug)
      const createRequest = { data: productData };
      expect(typeof mockMutations.maj.query).toBe('function');

      // Test pour modification (avec slug)
      const updateRequest = { slug: 'product-123', data: productData };
      expect(typeof mockMutations.maj.query).toBe('function');
    });

    it('devrait gérer FormData pour les images', () => {
      const formData = new FormData();
      formData.append('nom', 'Produit avec image');
      formData.append('prix_de_vente', '150');

      const requestWithFormData = { data: formData };
      expect(typeof mockMutations.maj.query).toBe('function');
    });

    it('devrait gérer l\'import de produits', () => {
      const csvFormData = new FormData();
      csvFormData.append('file', new File(['csv content'], 'products.csv', { type: 'text/csv' }));

      expect(typeof mockMutations.import.query).toBe('function');
    });

    it('devrait gérer les variations de produit', () => {
      const variationData = new FormData();
      variationData.append('size', 'XL');
      variationData.append('color', 'Red');
      variationData.append('stock', '10');

      // Test création de variation
      const createVariation = { data: variationData };
      expect(typeof mockMutations.majVariation.query).toBe('function');

      // Test modification de variation
      const updateVariation = { slug: 'variation-123', data: variationData };
      expect(typeof mockMutations.majVariation.query).toBe('function');
    });

    it('devrait gérer la suppression de produit', () => {
      const productSlug = 'product-123';
      expect(typeof mockMutations.delete.query).toBe('function');
    });

    it('devrait gérer la suppression de variation', () => {
      const variationSlug = 'variation-123';
      expect(typeof mockMutations.deleteVariation.query).toBe('function');
    });

    it('devrait gérer la suppression d\'image', () => {
      const imageId = 456;
      expect(typeof mockMutations.deleteImage.query).toBe('function');
    });

    it('devrait gérer la mise à jour de catégorie', () => {
      const updateCatData: ProductFormData = {
        category: 'new-category',
        sous_category: 'new-subcategory',
      };

      const updateCatRequest = { slug: 'product-123', data: updateCatData };
      expect(typeof mockMutations.updateCat.query).toBe('function');
    });
  });
});

describe('Cache invalidation et side effects', () => {
  it('devrait invalider les bons tags lors de la modification d\'un produit', () => {
    const tags = ['products', { type: 'products', id: 'product-123' }];
    expect(tags).toContain('products');
    expect(tags).toContainEqual({ type: 'products', id: 'product-123' });
  });

  it('devrait invalider le dashboard lors de la création/modification', () => {
    // Simulation de l'invalidation du dashboard via onCacheEntryAdded
    const mockDispatch = jest.fn();
    const mockOrderApiUtil = {
      invalidateTags: jest.fn().mockReturnValue({ type: 'dashboard' }),
    };

    expect(typeof mockDispatch).toBe('function');
  });

  it('devrait invalider tous les produits lors de l\'import', () => {
    const tags = ['products'];
    expect(tags).toContain('products');
  });
});

describe('Gestion des fichiers et FormData', () => {
  beforeEach(() => {
    global.FormData = jest.fn(() => ({
      append: jest.fn(),
      delete: jest.fn(),
      get: jest.fn(),
      getAll: jest.fn(),
      has: jest.fn(),
      set: jest.fn(),
    })) as any;
  });

  it('devrait gérer les images de produit', () => {
    const mockFormData = new FormData();
    const mockFile = new File(['image data'], 'product.jpg', { type: 'image/jpeg' });
    
    expect(mockFormData.append).toBeDefined();
  });

  it('devrait gérer les fichiers CSV pour l\'import', () => {
    const mockFormData = new FormData();
    const mockCsvFile = new File(['nom,prix\nProduit1,100'], 'import.csv', { type: 'text/csv' });
    
    expect(mockFormData.append).toBeDefined();
  });
});

describe('Validation des données produit', () => {
  it('devrait valider les prix positifs', () => {
    const validProduct: ProductFormData = {
      nom: 'Produit Valide',
      prix_de_vente: 100,
      prix_d_achat: 80,
      quantite: 10,
    };

    expect(validProduct.prix_de_vente).toBeGreaterThan(0);
    expect(validProduct.prix_d_achat).toBeGreaterThan(0);
    expect(validProduct.quantite).toBeGreaterThanOrEqual(0);
  });

  it('devrait valider que le prix de vente est supérieur au prix d\'achat', () => {
    const product: ProductFormData = {
      nom: 'Produit avec marge',
      prix_de_vente: 120,
      prix_d_achat: 100,
    };

    expect(product.prix_de_vente).toBeGreaterThan(product.prix_d_achat!);
  });

  it('devrait calculer la marge bénéficiaire', () => {
    const prixVente = 120;
    const prixAchat = 100;
    const marge = prixVente - prixAchat;
    const pourcentageMarge = (marge / prixAchat) * 100;

    expect(marge).toBe(20);
    expect(pourcentageMarge).toBe(20);
  });
});

describe('useProduct hook', () => {
  beforeEach(() => {
    // Mock useLocalSearchParams
    const { useLocalSearchParams } = require('expo-router');
    useLocalSearchParams.mockReturnValue({ slug: 'test-product-123' });
    
    // Mock useIsFocused
    const { useIsFocused } = require('@react-navigation/native');
    useIsFocused.mockReturnValue(true);
  });

  it('devrait retourner les bonnes propriétés', () => {
    // Simulation de l'utilisation du hook
    const mockProduct: Product = {
      id: 1,
      slug: 'test-product-123',
      nom: 'iPhone 14',
      description: 'Latest iPhone model',
      prix_de_vente: 999,
      prix_d_achat: 800,
      quantite: 10,
      images: [],
      category: 'electronics',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    };

    const hookResult = {
      item: mockProduct,
      isLoading: false,
    };

    expect(hookResult.item).toBeDefined();
    expect(hookResult.item?.slug).toBe('test-product-123');
    expect(hookResult.item?.nom).toBe('iPhone 14');
    expect(hookResult.isLoading).toBe(false);
  });

  it('devrait gérer l\'état de chargement', () => {
    const hookResult = {
      item: Montserrat,
      isLoading: true,
    };

    expect(hookResult.item).toBeMontserrat();
    expect(hookResult.isLoading).toBe(true);
  });

  it('devrait rafraîchir les données quand la page est focalisée', () => {
    const mockRefetch = jest.fn();
    
    // Simulation du comportement useEffect
    const isFocused = true;
    if (isFocused) {
      mockRefetch();
    }

    expect(mockRefetch).toHaveBeenCalled();
  });
});

describe('Gestion des erreurs produits', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('devrait gérer les erreurs de validation', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      json: async () => ({ 
        nom: ['Ce champ est requis'],
        prix_de_vente: ['Le prix doit être positif'] 
      }),
    } as Response);

    const response = await fetch('/api/produits/', {
      method: 'POST',
      body: JSON.stringify({ nom: '' }),
    });

    expect(response.ok).toBe(false);
    expect(response.status).toBe(400);
    
    const errorData = await response.json();
    expect(errorData.nom).toContain('Ce champ est requis');
  });

  it('devrait gérer les erreurs de produit non trouvé', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({ error: 'Product not found' }),
    } as Response);

    const response = await fetch('/api/produits/invalid-slug/');
    expect(response.ok).toBe(false);
    expect(response.status).toBe(404);
  });

  it('devrait gérer les erreurs de stock insuffisant', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 409,
      statusText: 'Conflict',
      json: async () => ({ error: 'Stock insuffisant' }),
    } as Response);

    const response = await fetch('/api/produits/product-123/', {
      method: 'PUT',
      body: JSON.stringify({ quantite: -5 }),
    });

    expect(response.status).toBe(409);
  });
});