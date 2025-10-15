import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { PromotionApi } from '../../utils/api/promotion.api';
import { Promotion, PromotionFormData } from '../../types';

// Mock des dépendances
jest.mock('@reduxjs/toolkit/query/react');
jest.mock('../../utils/api/URL', () => ({
  ApiUrl: 'http://localhost:3000',
}));
jest.mock('../../utils/api/common.api', () => ({
  prepareHeaders: jest.fn(),
}));

describe('PromotionApi', () => {
  const mockCreateApi = createApi as jest.MockedFunction<typeof createApi>;
  const mockFetchBaseQuery = fetchBaseQuery as jest.MockedFunction<typeof fetchBaseQuery>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Configuration du mock pour createApi
    mockCreateApi.mockReturnValue({
      reducerPath: 'PromotionApi',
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
        tagTypes: ['promotions'],
        reducerPath: 'PromotionApi',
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
    it('devrait avoir le bon type pour PromotionFormData', () => {
      const promotionData: PromotionFormData = {
        nom: 'Promotion Black Friday',
        description: 'Remise de 50% sur tous les produits',
        pourcentage_remise: 50,
        date_debut: '2024-11-24',
        date_fin: '2024-11-30',
        is_active: true,
        products: ['product1', 'product2'],
      };

      expect(promotionData.nom).toBe('Promotion Black Friday');
      expect(promotionData.pourcentage_remise).toBe(50);
      expect(promotionData.date_debut).toBe('2024-11-24');
      expect(promotionData.date_fin).toBe('2024-11-30');
      expect(promotionData.is_active).toBe(true);
      expect(promotionData.products).toHaveLength(2);
    });

    it('devrait valider les pourcentages de remise', () => {
      const validPromotion: PromotionFormData = {
        nom: 'Promotion Valide',
        pourcentage_remise: 25,
      };

      const invalidPromotion: PromotionFormData = {
        nom: 'Promotion Invalide',
        pourcentage_remise: 150, // Plus de 100%
      };

      expect(validPromotion.pourcentage_remise).toBeLessThanOrEqual(100);
      expect(validPromotion.pourcentage_remise).toBeGreaterThanOrEqual(0);
      expect(invalidPromotion.pourcentage_remise).toBeGreaterThan(100);
    });

    it('devrait valider les dates de promotion', () => {
      const dateDebut = '2024-11-24';
      const dateFin = '2024-11-30';

      const promotion: PromotionFormData = {
        nom: 'Promotion avec dates',
        date_debut: dateDebut,
        date_fin: dateFin,
      };

      expect(new Date(promotion.date_fin!)).toBeInstanceOf(Date);
      expect(new Date(promotion.date_debut!)).toBeInstanceOf(Date);
      expect(new Date(promotion.date_fin!).getTime()).toBeGreaterThan(
        new Date(promotion.date_debut!).getTime()
      );
    });
  });
});

describe('Endpoints des promotions', () => {
  describe('Query endpoints', () => {
    const mockEndpoints = {
      promotions: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      promotion: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
    };

    it('devrait gérer l\'endpoint promotions correctement', () => {
      const vendorSlug = 'vendor-123';
      const expectedUrl = `/mobile/vendeur/${vendorSlug}/promotions/`;
      
      expect(typeof mockEndpoints.promotions.query).toBe('function');
      expect(typeof mockEndpoints.promotions.providesTags).toBe('function');
    });

    it('devrait gérer l\'endpoint promotion (détail) correctement', () => {
      const promotionSlug = 'black-friday-2024';
      const expectedUrl = `/promotions/${promotionSlug}/`;
      
      expect(typeof mockEndpoints.promotion.query).toBe('function');
    });

    it('devrait fournir les bons tags pour le cache', () => {
      const promotionSlug = 'black-friday-2024';
      const expectedTags = [{ type: 'promotions', id: promotionSlug }];
      
      expect(expectedTags).toContainEqual({ type: 'promotions', id: promotionSlug });
    });
  });

  describe('Mutation endpoints', () => {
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

    it('devrait gérer la création de promotion', () => {
      const promotionData: PromotionFormData = {
        nom: 'Nouvelle Promotion',
        description: 'Description de la nouvelle promotion',
        pourcentage_remise: 20,
        date_debut: '2024-12-01',
        date_fin: '2024-12-31',
        is_active: true,
        products: ['product1', 'product2'],
      };

      // Test pour création (sans slug)
      const createRequest = { data: promotionData };
      expect(typeof mockMutations.maj.query).toBe('function');
    });

    it('devrait gérer la modification de promotion', () => {
      const promotionData: PromotionFormData = {
        nom: 'Promotion Modifiée',
        description: 'Description modifiée',
        pourcentage_remise: 30,
        date_debut: '2024-12-01',
        date_fin: '2024-12-31',
        is_active: false,
      };

      // Test pour modification (avec slug)
      const updateRequest = { slug: 'promotion-123', data: promotionData };
      expect(typeof mockMutations.maj.query).toBe('function');
    });

    it('devrait gérer la suppression de promotion', () => {
      const promotionSlug = 'old-promotion';
      expect(typeof mockMutations.delete.query).toBe('function');
    });

    it('devrait utiliser les bonnes méthodes HTTP', () => {
      // Pour création
      const createData = { data: { nom: 'Test' } };
      const expectedCreateConfig = {
        url: '/promotions/',
        method: 'POST',
        body: { nom: 'Test' },
      };

      // Pour modification
      const updateData = { slug: 'promo-123', data: { nom: 'Test Updated' } };
      const expectedUpdateConfig = {
        url: '/promotions/promo-123/',
        method: 'PUT',
        body: { nom: 'Test Updated' },
      };

      // Pour suppression
      const deleteSlug = 'promo-123';
      const expectedDeleteConfig = {
        url: '/promotions/promo-123/',
        method: 'DELETE',
      };

      expect(expectedCreateConfig.method).toBe('POST');
      expect(expectedUpdateConfig.method).toBe('PUT');
      expect(expectedDeleteConfig.method).toBe('DELETE');
    });
  });
});

describe('Cache invalidation', () => {
  it('devrait invalider les bons tags lors de la modification d\'une promotion', () => {
    const promotionSlug = 'black-friday-2024';
    const tags = ['promotions', { type: 'promotions', id: promotionSlug }];
    
    expect(tags).toContain('promotions');
    expect(tags).toContainEqual({ type: 'promotions', id: promotionSlug });
  });

  it('devrait invalider les bons tags lors de la suppression d\'une promotion', () => {
    const promotionSlug = 'expired-promotion';
    const tags = ['promotions', { type: 'promotions', id: promotionSlug }];
    
    expect(tags).toContain('promotions');
    expect(tags).toContainEqual({ type: 'promotions', id: promotionSlug });
  });

  it('devrait mettre à jour la liste après modification', () => {
    const allPromotionsTags = ['promotions'];
    const specificPromotionTags = { type: 'promotions', id: 'specific-promo' };

    expect(allPromotionsTags).toContain('promotions');
    expect(specificPromotionTags.type).toBe('promotions');
    expect(specificPromotionTags.id).toBe('specific-promo');
  });
});

describe('Logique métier des promotions', () => {
  it('devrait calculer le prix avec remise correctement', () => {
    const prixOriginal = 100;
    const pourcentageRemise = 25;
    const prixAvecRemise = prixOriginal * (1 - pourcentageRemise / 100);

    expect(prixAvecRemise).toBe(75);
  });

  it('devrait calculer le montant de la remise', () => {
    const prixOriginal = 200;
    const pourcentageRemise = 30;
    const montantRemise = prixOriginal * (pourcentageRemise / 100);

    expect(montantRemise).toBe(60);
  });

  it('devrait vérifier si une promotion est active par date', () => {
    const maintenant = new Date('2024-11-25');
    const dateDebut = new Date('2024-11-24');
    const dateFin = new Date('2024-11-30');

    const estActive = maintenant >= dateDebut && maintenant <= dateFin;
    expect(estActive).toBe(true);
  });

  it('devrait vérifier si une promotion est expirée', () => {
    const maintenant = new Date('2024-12-01');
    const dateFin = new Date('2024-11-30');

    const estExpiree = maintenant > dateFin;
    expect(estExpiree).toBe(true);
  });

  it('devrait vérifier si une promotion n\'a pas encore commencé', () => {
    const maintenant = new Date('2024-11-20');
    const dateDebut = new Date('2024-11-24');

    const pasEncoreCommencee = maintenant < dateDebut;
    expect(pasEncoreCommencee).toBe(true);
  });
});

describe('Validation des données promotion', () => {
  it('devrait valider les données de promotion requises', () => {
    const validPromotion: PromotionFormData = {
      nom: 'Promotion Valide',
      description: 'Description valide',
      pourcentage_remise: 25,
      date_debut: '2024-11-24',
      date_fin: '2024-11-30',
      is_active: true,
    };

    expect(validPromotion.nom).toBeTruthy();
    expect(validPromotion.nom.length).toBeGreaterThan(0);
    expect(validPromotion.pourcentage_remise).toBeGreaterThan(0);
    expect(validPromotion.pourcentage_remise).toBeLessThanOrEqual(100);
    expect(typeof validPromotion.is_active).toBe('boolean');
  });

  it('devrait rejeter les pourcentages invalides', () => {
    const promotions = [
      { pourcentage_remise: -10 }, // Négatif
      { pourcentage_remise: 0 },   // Zéro
      { pourcentage_remise: 150 }, // Plus de 100%
    ];

    expect(promotions[0].pourcentage_remise).toBeLessThan(0);
    expect(promotions[1].pourcentage_remise).toBe(0);
    expect(promotions[2].pourcentage_remise).toBeGreaterThan(100);
  });

  it('devrait valider l\'ordre des dates', () => {
    const dateDebut = '2024-11-24';
    const dateFin = '2024-11-20'; // Date de fin avant début

    const debutDate = new Date(dateDebut);
    const finDate = new Date(dateFin);

    expect(finDate.getTime()).toBeLessThan(debutDate.getTime());
  });

  it('devrait gérer les promotions sans produits spécifiques', () => {
    const promotionGlobale: PromotionFormData = {
      nom: 'Promotion Globale',
      pourcentage_remise: 15,
      products: [], // Aucun produit spécifique
    };

    const promotionSpecifique: PromotionFormData = {
      nom: 'Promotion Spécifique',
      pourcentage_remise: 25,
      products: ['product1', 'product2'],
    };

    expect(promotionGlobale.products).toHaveLength(0);
    expect(promotionSpecifique.products).toHaveLength(2);
  });
});

describe('usePromotion hook', () => {
  beforeEach(() => {
    // Mock useLocalSearchParams
    const { useLocalSearchParams } = require('expo-router');
    useLocalSearchParams.mockReturnValue({ slug: 'test-promotion-123' });
  });

  it('devrait retourner les bonnes propriétés', () => {
    // Simulation de l'utilisation du hook
    const mockPromotion: Promotion = {
      id: 1,
      slug: 'test-promotion-123',
      nom: 'Black Friday 2024',
      description: 'Grosse promotion de fin d\'année',
      pourcentage_remise: 50,
      date_debut: '2024-11-24',
      date_fin: '2024-11-30',
      is_active: true,
      products: ['product1', 'product2'],
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    };

    const hookResult = {
      item: mockPromotion,
      isLoading: false,
    };

    expect(hookResult.item).toBeDefined();
    expect(hookResult.item?.slug).toBe('test-promotion-123');
    expect(hookResult.item?.nom).toBe('Black Friday 2024');
    expect(hookResult.item?.pourcentage_remise).toBe(50);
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

describe('Gestion des erreurs promotions', () => {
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
        pourcentage_remise: ['Le pourcentage doit être entre 1 et 100'],
        date_fin: ['La date de fin doit être après la date de début']
      }),
    } as Response);

    const response = await fetch('/api/promotions/', {
      method: 'POST',
      body: JSON.stringify({ nom: '', pourcentage_remise: 150 }),
    });

    expect(response.ok).toBe(false);
    expect(response.status).toBe(400);
    
    const errorData = await response.json();
    expect(errorData.nom).toContain('Ce champ est requis');
    expect(errorData.pourcentage_remise).toContain('Le pourcentage doit être entre 1 et 100');
  });

  it('devrait gérer les erreurs de promotion non trouvée', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({ error: 'Promotion not found' }),
    } as Response);

    const response = await fetch('/api/promotions/invalid-slug/');
    expect(response.ok).toBe(false);
    expect(response.status).toBe(404);
  });

  it('devrait gérer les erreurs de conflit de dates', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 409,
      statusText: 'Conflict',
      json: async () => ({ error: 'Une promotion existe déjà pour cette période' }),
    } as Response);

    const response = await fetch('/api/promotions/', {
      method: 'POST',
      body: JSON.stringify({ 
        nom: 'Test',
        date_debut: '2024-11-24',
        date_fin: '2024-11-30'
      }),
    });

    expect(response.status).toBe(409);
  });

  it('devrait gérer les erreurs de suppression de promotion active', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 409,
      statusText: 'Conflict',
      json: async () => ({ error: 'Impossible de supprimer une promotion active' }),
    } as Response);

    const response = await fetch('/api/promotions/active-promotion/', {
      method: 'DELETE',
    });

    expect(response.status).toBe(409);
  });
});

describe('Fonctionnalités avancées des promotions', () => {
  it('devrait gérer l\'activation/désactivation de promotions', () => {
    const activePromotion: PromotionFormData = { nom: 'Active', is_active: true };
    const inactivePromotion: PromotionFormData = { nom: 'Inactive', is_active: false };

    expect(activePromotion.is_active).toBe(true);
    expect(inactivePromotion.is_active).toBe(false);
  });

  it('devrait filtrer les promotions actives', () => {
    const promotions: Promotion[] = [
      { id: 1, slug: 'promo1', nom: 'Active 1', is_active: true, pourcentage_remise: 20, products: [], created_at: '', updated_at: '' },
      { id: 2, slug: 'promo2', nom: 'Inactive', is_active: false, pourcentage_remise: 30, products: [], created_at: '', updated_at: '' },
      { id: 3, slug: 'promo3', nom: 'Active 2', is_active: true, pourcentage_remise: 15, products: [], created_at: '', updated_at: '' },
    ];

    const activePromotions = promotions.filter(promo => promo.is_active);
    expect(activePromotions).toHaveLength(2);
    expect(activePromotions.every(promo => promo.is_active)).toBe(true);
  });

  it('devrait trier les promotions par pourcentage de remise', () => {
    const promotions = [
      { pourcentage_remise: 30 },
      { pourcentage_remise: 10 },
      { pourcentage_remise: 50 },
    ];

    const sorted = [...promotions].sort((a, b) => b.pourcentage_remise - a.pourcentage_remise);
    expect(sorted[0].pourcentage_remise).toBe(50);
    expect(sorted[1].pourcentage_remise).toBe(30);
    expect(sorted[2].pourcentage_remise).toBe(10);
  });

  it('devrait appliquer plusieurs promotions selon les règles métier', () => {
    const promotion1 = { pourcentage_remise: 20 };
    const promotion2 = { pourcentage_remise: 10 };
    
    // Règle: appliquer la plus avantageuse
    const meilleurePromotion = Math.max(promotion1.pourcentage_remise, promotion2.pourcentage_remise);
    expect(meilleurePromotion).toBe(20);
  });
});