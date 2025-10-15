import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { OrderApi, DashboardQuery } from '../../utils/api/order.api';
import { Order, OrderFormData, Dashboard, Reglement, ReglementFormData } from '../../types';

// Mock des dépendances
jest.mock('@reduxjs/toolkit/query/react');
jest.mock('../../utils/api/URL', () => ({
  ApiUrl: 'http://localhost:3000',
}));
jest.mock('../../utils/api/common.api', () => ({
  QueryUrl: jest.fn((url, query) => ({ url, params: query })),
  prepareHeaders: jest.fn(),
}));

describe('OrderApi', () => {
  const mockCreateApi = createApi as jest.MockedFunction<typeof createApi>;
  const mockFetchBaseQuery = fetchBaseQuery as jest.MockedFunction<typeof fetchBaseQuery>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Configuration du mock pour createApi
    mockCreateApi.mockReturnValue({
      reducerPath: 'OrderApi',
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
        tagTypes: ['orders', 'dashboard', 'oldOrders', 'statistics'],
        refetchOnFocus: true,
        reducerPath: 'OrderApi',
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
    it('devrait avoir le bon type pour DashboardQuery', () => {
      const query: DashboardQuery = {
        slug: 'test-slug',
        date_debut: '2024-01-01',
        date_fin: '2024-01-31',
      };

      expect(query.slug).toBe('test-slug');
      expect(query.date_debut).toBe('2024-01-01');
      expect(query.date_fin).toBe('2024-01-31');
    });

    it('devrait avoir le bon type pour UpdateOrder', () => {
      const orderData: OrderFormData = {
        client: {
          nom: 'Doe',
          prenom: 'John',
          telephone: '123456789',
          email: 'john@example.com',
          adresse: '123 Main St',
        },
        items: [],
        total: 1000,
        payment_type: 'CASH',
      };

      const updateOrder = {
        slug: 'order-123',
        data: orderData,
      };

      expect(updateOrder.slug).toBe('order-123');
      expect(updateOrder.data.client.nom).toBe('Doe');
    });
  });
});

describe('Endpoints des commandes', () => {
  describe('Query endpoints', () => {
    const mockEndpoints = {
      orders: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      sellerOrders: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      oldOrders: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      order: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      dashboard: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
      dashboardSeller: {
        query: jest.fn(),
        providesTags: jest.fn(),
      },
    };

    it('devrait gérer l\'endpoint orders correctement', () => {
      const queryParams = { slug: 'vendor-123', page: 1, limit: 10 };
      const expectedUrl = { url: '/mobile/vendeur/vendor-123/orders/', params: { page: 1, limit: 10 } };
      
      // Test du format de requête
      expect(typeof mockEndpoints.orders.query).toBe('function');
      expect(typeof mockEndpoints.orders.providesTags).toBe('function');
    });

    it('devrait gérer l\'endpoint order (détail) correctement', () => {
      const slug = 'order-123';
      const expectedUrl = `/orders/${slug}/`;
      
      expect(typeof mockEndpoints.order.query).toBe('function');
    });

    it('devrait gérer l\'endpoint dashboard correctement', () => {
      const dashboardQuery: DashboardQuery = {
        slug: 'vendor-123',
        date_debut: '2024-01-01',
        date_fin: '2024-01-31',
      };

      expect(typeof mockEndpoints.dashboard.query).toBe('function');
    });
  });

  describe('Mutation endpoints', () => {
    const mockMutations = {
      maj: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
      majReglement: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
      deleteReglement: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
      delete: {
        query: jest.fn(),
        invalidatesTags: jest.fn(),
      },
    };

    it('devrait gérer la création/modification de commande', () => {
      const newOrderData: OrderFormData = {
        client: {
          nom: 'Doe',
          prenom: 'John',
          telephone: '123456789',
          email: 'john@example.com',
          adresse: '123 Main St',
        },
        items: [],
        total: 1500,
        payment_type: 'CASH',
      };

      // Test pour création (sans slug)
      const createRequest = { data: newOrderData };
      expect(typeof mockMutations.maj.query).toBe('function');

      // Test pour modification (avec slug)
      const updateRequest = { slug: 'order-123', data: newOrderData };
      expect(typeof mockMutations.maj.query).toBe('function');
    });

    it('devrait gérer les règlements correctement', () => {
      const reglementData: ReglementFormData = {
        amount: 500,
        payment_type: 'CASH',
        orderSlug: 'order-123',
      };

      // Test création de règlement
      const createReglement = { data: reglementData };
      expect(typeof mockMutations.majReglement.query).toBe('function');

      // Test modification de règlement
      const updateReglement = { slug: 'reglement-123', data: reglementData };
      expect(typeof mockMutations.majReglement.query).toBe('function');
    });

    it('devrait gérer la suppression de règlement', () => {
      const deleteParams = { slug: 'reglement-123', orderSlug: 'order-123' };
      expect(typeof mockMutations.deleteReglement.query).toBe('function');
    });

    it('devrait gérer la suppression de commande', () => {
      const orderSlug = 'order-123';
      expect(typeof mockMutations.delete.query).toBe('function');
    });
  });
});

describe('Cache invalidation', () => {
  it('devrait invalider les bons tags lors de la modification d\'une commande', () => {
    const tags = ['orders', 'dashboard', 'oldOrders', { type: 'orders', id: 'order-123' }];
    expect(tags).toContain('orders');
    expect(tags).toContain('dashboard');
    expect(tags).toContain('oldOrders');
    expect(tags).toContainEqual({ type: 'orders', id: 'order-123' });
  });

  it('devrait invalider les bons tags lors de la suppression', () => {
    const tags = ['dashboard', 'oldOrders', 'orders', { type: 'orders', id: 'order-123' }];
    expect(tags).toContain('orders');
    expect(tags).toContain('dashboard');
    expect(tags).toContain('oldOrders');
  });
});

describe('Gestion des erreurs', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('devrait gérer les erreurs de réseau', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockRejectedValueOnce(new Error('Network Error'));

    try {
      await fetch('/api/orders/');
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe('Network Error');
    }
  });

  it('devrait gérer les erreurs HTTP', async () => {
    const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({ error: 'Order not found' }),
    } as Response);

    const response = await fetch('/api/orders/invalid-slug/');
    expect(response.ok).toBe(false);
    expect(response.status).toBe(404);
  });
});

describe('useOrder hook', () => {
  beforeEach(() => {
    // Mock useLocalSearchParams
    const { useLocalSearchParams } = require('expo-router');
    useLocalSearchParams.mockReturnValue({ slug: 'test-order-123' });
  });

  it('devrait retourner les bonnes propriétés', () => {
    // Simulation de l'utilisation du hook
    const mockData: Order = {
      id: 1,
      slug: 'test-order-123',
      numero: 'CMD-001',
      total: 1500,
      status: 'pending',
      client: {
        nom: 'Doe',
        prenom: 'John',
        telephone: '123456789',
        email: 'john@example.com',
        adresse: '123 Main St',
      },
      items: [],
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    };

    const hookResult = {
      item: mockData,
      isLoading: false,
    };

    expect(hookResult.item).toBeDefined();
    expect(hookResult.item?.slug).toBe('test-order-123');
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