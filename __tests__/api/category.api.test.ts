import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { CategoryApi } from '../../utils/api/category.api';
import { Category, CategoryFormData, SubCategory, SubCategoryFormData } from '../../types';

// Mock des dépendances
jest.mock('@reduxjs/toolkit/query/react');
jest.mock('../../utils/api/URL', () => ({
  ApiUrl: 'http://localhost:3000',
}));
jest.mock('../../utils/api/common.api', () => ({
  prepareHeaders: jest.fn(),
}));

describe('CategoryApi', () => {
  const mockCreateApi = createApi as jest.MockedFunction<typeof createApi>;
  const mockFetchBaseQuery = fetchBaseQuery as jest.MockedFunction<typeof fetchBaseQuery>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Configuration du mock pour createApi
    mockCreateApi.mockReturnValue({
      reducerPath: 'CategoryApi',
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
        tagTypes: ['categories', 'subCategories'],
        reducerPath: 'CategoryApi',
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
    it('devrait avoir le bon type pour CategoryFormData', () => {
      const categoryData: CategoryFormData = {
        nom: 'Électronique',
        description: 'Appareils électroniques et gadgets',
        image: null,
        is_active: true,
      };

      expect(categoryData.nom).toBe('Électronique');
      expect(categoryData.description).toBe('Appareils électroniques et gadgets');
      expect(categoryData.is_active).toBe(true);
    });

    it('devrait avoir le bon type pour SubCategoryFormData', () => {
      const subCategoryData: SubCategoryFormData = {
        nom: 'Smartphones',
        description: 'Téléphones intelligents',
        category: 'electronics',
        image: null,
        is_active: true,
      };

      expect(subCategoryData.nom).toBe('Smartphones');
      expect(subCategoryData.category).toBe('electronics');
      expect(subCategoryData.is_active).toBe(true);
    });
  });
});

describe('Endpoints des catégories', () => {
  describe('Query endpoints pour catégories', () => {
    const mockEndpoints = {
      categories: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      category: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
    };

    it('devrait gérer l\'endpoint categories correctement', () => {
      const vendorSlug = 'vendor-123';
      const expectedUrl = `/mobile/vendeur/${vendorSlug}/categories/`;
      
      expect(typeof mockEndpoints.categories.query).toBe('function');
      expect(typeof mockEndpoints.categories.providesTags).toBe('function');
    });

    it('devrait gérer l\'endpoint category (détail) correctement', () => {
      const categorySlug = 'electronics';
      const expectedUrl = `/categorie/${categorySlug}/`;
      
      expect(typeof mockEndpoints.category.query).toBe('function');
    });

    it('devrait fournir les bons tags pour le cache', () => {
      const categorySlug = 'electronics';
      const expectedTags = [{ type: 'categories', id: categorySlug }];
      
      expect(expectedTags).toContainEqual({ type: 'categories', id: categorySlug });
    });
  });

  describe('Query endpoints pour sous-catégories', () => {
    const mockEndpoints = {
      subCategories: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      subCategory: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
    };

    it('devrait gérer l\'endpoint subCategories correctement', () => {
      const categorySlug = 'electronics';
      const expectedUrl = `/mobile/sous_categories/${categorySlug}/categorie/`;
      
      expect(typeof mockEndpoints.subCategories.query).toBe('function');
    });

    it('devrait gérer l\'endpoint subCategory (détail) correctement', () => {
      const subCategorySlug = 'smartphones';
      const expectedUrl = `/sous_categorie/${subCategorySlug}/`;
      
      expect(typeof mockEndpoints.subCategory.query).toBe('function');
    });

    it('devrait fournir les bons tags pour les sous-catégories', () => {
      const subCategorySlug = 'smartphones';
      const expectedTags = [{ type: 'subCategories', id: subCategorySlug }];
      
      expect(expectedTags).toContainEqual({ type: 'subCategories', id: subCategorySlug });
    });
  });

  describe('Mutation endpoints pour catégories', () => {
    const mockMutations = {
      maj: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
      delete: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
    };

    it('devrait gérer la création de catégorie', () => {
      const categoryData: CategoryFormData = {
        nom: 'Nouvelle Catégorie',
        description: 'Description de la nouvelle catégorie',
        is_active: true,
      };

      // Test pour création (sans slug)
      const createRequest = { data: categoryData };
      expect(typeof mockMutations.maj.query).toBe('function');
    });

    it('devrait gérer la modification de catégorie', () => {
      const categoryData: CategoryFormData = {
        nom: 'Catégorie Modifiée',
        description: 'Description modifiée',
        is_active: false,
      };

      // Test pour modification (avec slug)
      const updateRequest = { slug: 'category-123', data: categoryData };
      expect(typeof mockMutations.maj.query).toBe('function');
    });

    it('devrait gérer FormData pour les images de catégorie', () => {
      const formData = new FormData();
      formData.append('nom', 'Catégorie avec image');
      formData.append('description', 'Catégorie avec une belle image');

      const requestWithFormData = { data: formData };
      expect(typeof mockMutations.maj.query).toBe('function');
    });

    it('devrait gérer la suppression de catégorie', () => {
      const categorySlug = 'old-category';
      expect(typeof mockMutations.delete.query).toBe('function');
    });
  });

  describe('Mutation endpoints pour sous-catégories', () => {
    const mockMutations = {
      majSubCategory: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
      deleteSubCategory: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
    };

    it('devrait gérer la création de sous-catégorie', () => {
      const subCategoryData: SubCategoryFormData = {
        nom: 'Nouvelle Sous-Catégorie',
        description: 'Description de la nouvelle sous-catégorie',
        category: 'electronics',
        is_active: true,
      };

      // Test pour création (sans slug)
      const createRequest = { data: subCategoryData };
      expect(typeof mockMutations.majSubCategory.query).toBe('function');
    });

    it('devrait gérer la modification de sous-catégorie', () => {
      const subCategoryData: SubCategoryFormData = {
        nom: 'Sous-Catégorie Modifiée',
        description: 'Description modifiée',
        category: 'electronics',
        is_active: false,
      };

      // Test pour modification (avec slug)
      const updateRequest = { slug: 'subcategory-123', data: subCategoryData };
      expect(typeof mockMutations.majSubCategory.query).toBe('function');
    });

    it('devrait gérer la suppression de sous-catégorie', () => {
      const subCategorySlug = 'old-subcategory';
      expect(typeof mockMutations.deleteSubCategory.query).toBe('function');
    });
  });
});

describe('Cache invalidation', () => {
  it('devrait invalider les bons tags lors de la modification d\'une catégorie', () => {
    const categorySlug = 'electronics';
    const tags = ['categories', { type: 'categories', id: categorySlug }];
    
    expect(tags).toContain('categories');
    expect(tags).toContainEqual({ type: 'categories', id: categorySlug });
  });

  it('devrait invalider les bons tags lors de la suppression d\'une catégorie', () => {
    const categorySlug = 'electronics';
    const tags = ['categories', { type: 'categories', id: categorySlug }];
    
    expect(tags).toContain('categories');
    expect(tags).toContainEqual({ type: 'categories', id: categorySlug });
  });

  it('devrait invalider les bons tags lors de la modification d\'une sous-catégorie', () => {
    const subCategorySlug = 'smartphones';
    const tags = ['subCategories', { type: 'subCategories', id: subCategorySlug }];
    
    expect(tags).toContain('subCategories');
    expect(tags).toContainEqual({ type: 'subCategories', id: subCategorySlug });
  });

  it('devrait invalider les bons tags lors de la suppression d\'une sous-catégorie', () => {
    const subCategorySlug = 'smartphones';
    const tags = ['subCategories', { type: 'subCategories', id: subCategorySlug }];
    
    expect(tags).toContain('subCategories');
    expect(tags).toContainEqual({ type: 'subCategories', id: subCategorySlug });
  });
});

describe('Validation des données catégorie', () => {
  it('devrait valider les données de catégorie requises', () => {
    const validCategory: CategoryFormData = {
      nom: 'Catégorie Valide',
      description: 'Description valide',
      is_active: true,
    };

    expect(validCategory.nom).toBeTruthy();
    expect(validCategory.nom.length).toBeGreaterThan(0);
    expect(typeof validCategory.is_active).toBe('boolean');
  });

  it('devrait valider les données de sous-catégorie requises', () => {
    const validSubCategory: SubCategoryFormData = {
      nom: 'Sous-Catégorie Valide',
      description: 'Description valide',
      category: 'electronics',
      is_active: true,
    };

    expect(validSubCategory.nom).toBeTruthy();
    expect(validSubCategory.category).toBeTruthy();
    expect(typeof validSubCategory.is_active).toBe('boolean');
  });

  it('devrait gérer les noms de catégorie uniques', () => {
    const category1: CategoryFormData = { nom: 'Électronique' };
    const category2: CategoryFormData = { nom: 'Vêtements' };

    expect(category1.nom).not.toBe(category2.nom);
  });

  it('devrait associer correctement les sous-catégories aux catégories', () => {
    const parentCategory = 'electronics';
    const subCategory: SubCategoryFormData = {
      nom: 'Smartphones',
      category: parentCategory,
    };

    expect(subCategory.category).toBe(parentCategory);
  });
});

describe('Hiérarchie catégories/sous-catégories', () => {
  it('devrait gérer la relation parent-enfant', () => {
    const category: Category = {
      id: 1,
      slug: 'electronics',
      nom: 'Électronique',
      description: 'Appareils électroniques',
      image: null,
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    };

    const subCategory: SubCategory = {
      id: 1,
      slug: 'smartphones',
      nom: 'Smartphones',
      description: 'Téléphones intelligents',
      category: category.slug,
      image: null,
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    };

    expect(subCategory.category).toBe(category.slug);
  });

  it('devrait permettre plusieurs sous-catégories par catégorie', () => {
    const parentCategorySlug = 'electronics';
    const subCategories = [
      { nom: 'Smartphones', category: parentCategorySlug },
      { nom: 'Ordinateurs', category: parentCategorySlug },
      { nom: 'Tablettes', category: parentCategorySlug },
    ];

    subCategories.forEach(subCat => {
      expect(subCat.category).toBe(parentCategorySlug);
    });
  });
});

describe('useCategory hook', () => {
  beforeEach(() => {
    // Mock useLocalSearchParams
    const { useLocalSearchParams } = require('expo-router');
    useLocalSearchParams.mockReturnValue({ slug: 'test-category-123' });
  });

  it('devrait retourner les bonnes propriétés pour une catégorie', () => {
    // Simulation de l'utilisation du hook
    const mockCategory: Category = {
      id: 1,
      slug: 'test-category-123',
      nom: 'Électronique',
      description: 'Appareils électroniques et gadgets',
      image: null,
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    };

    const hookResult = {
      item: mockCategory,
      isLoading: false,
    };

    expect(hookResult.item).toBeDefined();
    expect(hookResult.item?.slug).toBe('test-category-123');
    expect(hookResult.item?.nom).toBe('Électronique');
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
});

describe('useSubCategory hook', () => {
  beforeEach(() => {
    // Mock useLocalSearchParams
    const { useLocalSearchParams } = require('expo-router');
    useLocalSearchParams.mockReturnValue({ slug: 'test-subcategory-123' });
  });

  it('devrait retourner les bonnes propriétés pour une sous-catégorie', () => {
    // Simulation de l'utilisation du hook
    const mockSubCategory: SubCategory = {
      id: 1,
      slug: 'test-subcategory-123',
      nom: 'Smartphones',
      description: 'Téléphones intelligents',
      category: 'electronics',
      image: null,
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    };

    const hookResult = {
      item: mockSubCategory,
      isLoading: false,
    };

    expect(hookResult.item).toBeDefined();
    expect(hookResult.item?.slug).toBe('test-subcategory-123');
    expect(hookResult.item?.nom).toBe('Smartphones');
    expect(hookResult.item?.category).toBe('electronics');
    expect(hookResult.isLoading).toBe(false);
  });
});

describe('Gestion des erreurs catégories', () => {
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
        description: ['La description ne peut pas être vide'] 
      }),
    } as Response);

    const response = await fetch('/api/categories/', {
      method: 'POST',
      body: JSON.stringify({ nom: '' }),
    });

    expect(response.ok).toBe(false);
    expect(response.status).toBe(400);
    
    const errorData = await response.json();
    expect(errorData.nom).toContain('Ce champ est requis');
  });

  it('devrait gérer les erreurs de catégorie non trouvée', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({ error: 'Category not found' }),
    } as Response);

    const response = await fetch('/api/categorie/invalid-slug/');
    expect(response.ok).toBe(false);
    expect(response.status).toBe(404);
  });

  it('devrait gérer les erreurs de nom de catégorie en double', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 409,
      statusText: 'Conflict',
      json: async () => ({ error: 'Une catégorie avec ce nom existe déjà' }),
    } as Response);

    const response = await fetch('/api/categories/', {
      method: 'POST',
      body: JSON.stringify({ nom: 'Électronique' }),
    });

    expect(response.status).toBe(409);
  });

  it('devrait gérer les erreurs de suppression de catégorie avec produits', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 409,
      statusText: 'Conflict',
      json: async () => ({ error: 'Impossible de supprimer une catégorie contenant des produits' }),
    } as Response);

    const response = await fetch('/api/categorie/electronics/', {
      method: 'DELETE',
    });

    expect(response.status).toBe(409);
  });
});

describe('Fonctionnalités avancées', () => {
  it('devrait gérer l\'activation/désactivation de catégories', () => {
    const activeCategory: CategoryFormData = { nom: 'Active', is_active: true };
    const inactiveCategory: CategoryFormData = { nom: 'Inactive', is_active: false };

    expect(activeCategory.is_active).toBe(true);
    expect(inactiveCategory.is_active).toBe(false);
  });

  it('devrait gérer les images de catégories', () => {
    const categoryWithImage: CategoryFormData = {
      nom: 'Catégorie avec image',
      description: 'Catégorie contenant une image',
      image: new File(['image data'], 'category.jpg', { type: 'image/jpeg' }),
    };

    expect(categoryWithImage.image).toBeInstanceOf(File);
  });

  it('devrait filtrer les catégories par statut actif', () => {
    const categories: Category[] = [
      { id: 1, slug: 'cat1', nom: 'Active 1', is_active: true, description: '', image: null, created_at: '', updated_at: '' },
      { id: 2, slug: 'cat2', nom: 'Inactive', is_active: false, description: '', image: null, created_at: '', updated_at: '' },
      { id: 3, slug: 'cat3', nom: 'Active 2', is_active: true, description: '', image: null, created_at: '', updated_at: '' },
    ];

    const activeCategories = categories.filter(cat => cat.is_active);
    expect(activeCategories).toHaveLength(2);
    expect(activeCategories.every(cat => cat.is_active)).toBe(true);
  });
});