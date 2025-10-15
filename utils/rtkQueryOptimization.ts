import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { useCallback } from 'react';
import { ApiUrl } from './api/URL';
import { prepareHeaders } from './api/common.api';

// Configuration optimisée pour RTK Query
export const RTK_QUERY_CONFIG = {
  // Durée de cache par défaut
  DEFAULT_CACHE_TIME: 5 * 60 * 1000, // 5 minutes
  
  // Durée de cache pour les données statiques
  STATIC_CACHE_TIME: 30 * 60 * 1000, // 30 minutes
  
  // Durée de cache pour les données dynamiques
  DYNAMIC_CACHE_TIME: 2 * 60 * 1000, // 2 minutes
  
  // Nombre de requêtes en parallèle
  MAX_CONCURRENT_REQUESTS: 5,
  
  // Délai de retry
  RETRY_DELAY: 1000,
  
  // Nombre maximum de retries
  MAX_RETRIES: 3,
};

// Base query optimisée avec gestion d'erreur et retry
export const optimizedBaseQuery = fetchBaseQuery({
  baseUrl: `${ApiUrl}/api`,
  prepareHeaders,
  // Configuration des timeouts
  timeout: 30000, // 30 secondes
  // Configuration des retries
  fetchFn: async (input, init) => {
    let lastError: Error;
    
    for (let i = 0; i <= RTK_QUERY_CONFIG.MAX_RETRIES; i++) {
      try {
        const response = await fetch(input, init);
        
        // Vérifier si la réponse est valide
        if (!response.ok && response.status >= 500) {
          throw new Error(`Server error: ${response.status}`);
        }
        
        return response;
      } catch (error) {
        lastError = error as Error;
        
        // Ne pas retry pour les erreurs client (4xx)
        if (error instanceof Error && error.message.includes('4')) {
          throw error;
        }
        
        if (i < RTK_QUERY_CONFIG.MAX_RETRIES) {
          await new Promise(resolve => 
            setTimeout(resolve, RTK_QUERY_CONFIG.RETRY_DELAY * (i + 1))
          );
        }
      }
    }
    
    throw lastError!;
  },
});

// Configuration des tags pour l'invalidation intelligente
export const API_TAGS = {
  // Tags pour les données statiques
  STATIC: {
    CATEGORIES: 'categories',
    PAYMENT_METHODS: 'payment-methods',
    EXPENSE_TYPES: 'expense-types',
    USER_PROFILE: 'user-profile',
  },
  
  // Tags pour les données dynamiques
  DYNAMIC: {
    ORDERS: 'orders',
    PRODUCTS: 'products',
    EXPENSES: 'expenses',
    DASHBOARD: 'dashboard',
    STATISTICS: 'statistics',
  },
  
  // Tags pour les mutations
  MUTATIONS: {
    CREATE_ORDER: 'create-order',
    UPDATE_ORDER: 'update-order',
    DELETE_ORDER: 'delete-order',
    CREATE_PRODUCT: 'create-product',
    UPDATE_PRODUCT: 'update-product',
    DELETE_PRODUCT: 'delete-product',
    CREATE_EXPENSE: 'create-expense',
    UPDATE_EXPENSE: 'update-expense',
    DELETE_EXPENSE: 'delete-expense',
  },
} as const;

// Hook pour l'optimisation des requêtes RTK Query
export const useOptimizedQuery = <T>(
  queryHook: any,
  params: any,
  options: {
    skip?: boolean;
    pollingInterval?: number;
    refetchOnMountOrArgChange?: boolean | number;
    refetchOnFocus?: boolean;
    refetchOnReconnect?: boolean;
  } = {}
) => {
  const {
    skip = false,
    pollingInterval,
    refetchOnMountOrArgChange = true,
    refetchOnFocus = true,
    refetchOnReconnect = true,
  } = options;

  return queryHook(params, {
    skip,
    pollingInterval,
    refetchOnMountOrArgChange,
    refetchOnFocus,
    refetchOnReconnect,
    // Configuration du cache
    ...(params && typeof params === 'object' && 'cacheTime' in params ? {} : {
      // Cache intelligent basé sur le type de données
      keepUnusedDataFor: RTK_QUERY_CONFIG.DEFAULT_CACHE_TIME / 1000, // en secondes
    }),
  });
};

// Hook pour l'optimisation des mutations RTK Query
export const useOptimizedMutation = <T>(
  mutationHook: any,
  options: {
    onSuccess?: (data: T) => void;
    onError?: (error: any) => void;
    invalidateTags?: string[];
  } = {}
) => {
  const { onSuccess, onError, invalidateTags = [] } = options;

  const [mutation, result] = mutationHook();

  const optimizedMutation = useCallback(async (params: any) => {
    try {
      const data = await mutation(params).unwrap();
      
      // Invalider les tags spécifiés
      if (invalidateTags.length > 0) {
        // L'invalidation sera gérée par RTK Query automatiquement
        // via les tags dans les endpoints
      }
      
      onSuccess?.(data);
      return data;
    } catch (error) {
      onError?.(error);
      throw error;
    }
  }, [mutation, onSuccess, onError, invalidateTags]);

  return [optimizedMutation, result] as const;
};

// Configuration des endpoints optimisés
export const createOptimizedEndpoint = <T>(
  endpoint: string,
  options: {
    cacheTime?: number;
    tags?: string[];
    invalidatesTags?: string[];
    transformResponse?: (response: any) => T;
  } = {}
) => {
  const {
    cacheTime = RTK_QUERY_CONFIG.DEFAULT_CACHE_TIME,
    tags = [],
    invalidatesTags = [],
    transformResponse,
  } = options;

  return {
    query: () => endpoint,
    transformResponse,
    // Configuration du cache
    keepUnusedDataFor: cacheTime / 1000, // en secondes
    // Tags pour l'invalidation
    providesTags: tags,
    // Tags à invalider lors des mutations
    invalidatesTags,
  };
};

// Configuration des mutations optimisées
export const createOptimizedMutation = <T, R>(
  endpoint: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST',
  options: {
    invalidatesTags?: string[];
    transformResponse?: (response: any) => R;
  } = {}
) => {
  const {
    invalidatesTags = [],
    transformResponse,
  } = options;

  return {
    query: (data: T) => ({
      url: endpoint,
      method,
      body: data,
    }),
    transformResponse,
    // Tags à invalider après la mutation
    invalidatesTags,
  };
};

// Hook pour la gestion intelligente du cache
export const useCacheManagement = () => {
  const invalidateCache = useCallback((tags: string[]) => {
    // Cette fonction sera utilisée avec les hooks RTK Query
    // pour invalider manuellement le cache
    console.log('Invalidation du cache pour les tags:', tags);
  }, []);

  const clearAllCache = useCallback(() => {
    // Nettoyer tout le cache RTK Query
    console.log('Nettoyage complet du cache');
  }, []);

  const getCacheStats = useCallback(() => {
    // Obtenir les statistiques du cache
    return {
      size: 0, // Sera implémenté avec RTK Query
      entries: 0,
      hitRate: 0,
    };
  }, []);

  return {
    invalidateCache,
    clearAllCache,
    getCacheStats,
  };
};

// Configuration pour le prefetching intelligent
export const usePrefetching = () => {
  const prefetchData = useCallback(async (
    queryHook: any,
    params: any,
    priority: 'high' | 'medium' | 'low' = 'medium'
  ) => {
    try {
      // Prefetch basé sur la priorité
      const delay = priority === 'high' ? 0 : priority === 'medium' ? 100 : 500;
      
      setTimeout(() => {
        queryHook.prefetch(params);
      }, delay);
    } catch (error) {
      console.warn('Erreur lors du prefetch:', error);
    }
  }, []);

  const prefetchOnHover = useCallback((
    queryHook: any,
    params: any
  ) => {
    // Prefetch au survol (pour les éléments interactifs)
    return {
      onMouseEnter: () => prefetchData(queryHook, params, 'high'),
      onTouchStart: () => prefetchData(queryHook, params, 'high'),
    };
  }, [prefetchData]);

  return {
    prefetchData,
    prefetchOnHover,
  };
};
