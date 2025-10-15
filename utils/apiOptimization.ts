import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useMemo, useRef } from 'react';

// Configuration pour l'optimisation des API
export const API_OPTIMIZATION_CONFIG = {
  // Durée de cache par défaut (en millisecondes)
  DEFAULT_CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
  
  // Durée de cache pour les données statiques
  STATIC_CACHE_DURATION: 30 * 60 * 1000, // 30 minutes
  
  // Durée de cache pour les données dynamiques
  DYNAMIC_CACHE_DURATION: 2 * 60 * 1000, // 2 minutes
  
  // Taille maximale du cache (en MB)
  MAX_CACHE_SIZE: 50,
  
  // Nombre maximum de requêtes en parallèle
  MAX_CONCURRENT_REQUESTS: 5,
  
  // Délai de debounce pour les requêtes (en ms)
  DEBOUNCE_DELAY: 300,
  
  // Configuration des retry
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000,
};

// Types pour le cache
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  key: string;
}

interface RequestConfig {
  cache?: boolean;
  cacheDuration?: number;
  retry?: boolean;
  maxRetries?: number;
  debounce?: boolean;
  debounceDelay?: number;
}

// Gestionnaire de cache optimisé
class ApiCacheManager {
  private cache = new Map<string, CacheEntry<any>>();
  private pendingRequests = new Map<string, Promise<any>>();
  private requestQueue: Array<() => Promise<any>> = [];
  private activeRequests = 0;

  // Nettoyer le cache expiré
  private cleanExpiredCache() {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expiresAt < now) {
        this.cache.delete(key);
      }
    }
  }

  // Obtenir une entrée du cache
  get<T>(key: string): T | null {
    this.cleanExpiredCache();
    const entry = this.cache.get(key);
    if (entry && entry.expiresAt > Date.now()) {
      return entry.data;
    }
    return null;
  }

  // Mettre en cache une entrée
  set<T>(key: string, data: T, duration: number = API_OPTIMIZATION_CONFIG.DEFAULT_CACHE_DURATION) {
    const now = Date.now();
    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt: now + duration,
      key,
    });
  }

  // Invalider le cache
  invalidate(key: string) {
    this.cache.delete(key);
  }

  // Invalider le cache par pattern
  invalidatePattern(pattern: string) {
    const regex = new RegExp(pattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  // Gérer les requêtes en parallèle
  async executeRequest<T>(key: string, requestFn: () => Promise<T>): Promise<T> {
    // Vérifier si la requête est déjà en cours
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!;
    }

    // Vérifier le cache
    const cached = this.get<T>(key);
    if (cached) {
      return cached;
    }

    // Créer la requête
    const request = this.executeWithQueue(requestFn);
    this.pendingRequests.set(key, request);

    try {
      const result = await request;
      this.set(key, result);
      return result;
    } finally {
      this.pendingRequests.delete(key);
    }
  }

  // Exécuter avec gestion de la file d'attente
  private async executeWithQueue<T>(requestFn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push(async () => {
        try {
          const result = await requestFn();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });

      this.processQueue();
    });
  }

  // Traiter la file d'attente
  private async processQueue() {
    if (this.activeRequests >= API_OPTIMIZATION_CONFIG.MAX_CONCURRENT_REQUESTS) {
      return;
    }

    const request = this.requestQueue.shift();
    if (!request) return;

    this.activeRequests++;
    try {
      await request();
    } finally {
      this.activeRequests--;
      this.processQueue();
    }
  }

  // Obtenir les statistiques du cache
  getStats() {
    this.cleanExpiredCache();
    return {
      size: this.cache.size,
      activeRequests: this.activeRequests,
      pendingRequests: this.pendingRequests.size,
      queueLength: this.requestQueue.length,
    };
  }

  // Vider le cache
  clear() {
    this.cache.clear();
    this.pendingRequests.clear();
    this.requestQueue = [];
  }
}

// Instance globale du gestionnaire de cache
export const apiCache = new ApiCacheManager();

// Hook pour l'optimisation des requêtes
export const useApiOptimization = () => {
  const debounceTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Fonction de requête optimisée
  const optimizedRequest = useCallback(async <T>(
    key: string,
    requestFn: () => Promise<T>,
    config: RequestConfig = {}
  ): Promise<T> => {
    const {
      cache = true,
      cacheDuration = API_OPTIMIZATION_CONFIG.DEFAULT_CACHE_DURATION,
      retry = true,
      maxRetries = API_OPTIMIZATION_CONFIG.MAX_RETRIES,
      debounce = false,
      debounceDelay = API_OPTIMIZATION_CONFIG.DEBOUNCE_DELAY,
    } = config;

    // Gestion du debounce
    if (debounce) {
      return new Promise((resolve, reject) => {
        const timer = debounceTimers.current.get(key);
        if (timer) {
          clearTimeout(timer);
        }

        const newTimer = setTimeout(async () => {
          try {
            const result = await executeRequest();
            resolve(result);
          } catch (error) {
            reject(error);
          }
        }, debounceDelay);

        debounceTimers.current.set(key, newTimer);
      });
    }

    // Exécution de la requête
    const executeRequest = async (): Promise<T> => {
      if (cache) {
        return apiCache.executeRequest(key, requestFn);
      }

      // Retry logic
      if (retry) {
        let lastError: Error;
        for (let i = 0; i <= maxRetries; i++) {
          try {
            return await requestFn();
          } catch (error) {
            lastError = error as Error;
            if (i < maxRetries) {
              await new Promise(resolve => 
                setTimeout(resolve, API_OPTIMIZATION_CONFIG.RETRY_DELAY * (i + 1))
              );
            }
          }
        }
        throw lastError!;
      }

      return requestFn();
    };

    return executeRequest();
  }, []);

  // Invalider le cache
  const invalidateCache = useCallback((key: string) => {
    apiCache.invalidate(key);
  }, []);

  // Invalider le cache par pattern
  const invalidateCachePattern = useCallback((pattern: string) => {
    apiCache.invalidatePattern(pattern);
  }, []);

  // Obtenir les statistiques
  const getCacheStats = useCallback(() => {
    return apiCache.getStats();
  }, []);

  // Nettoyer les timers de debounce
  const cleanup = useCallback(() => {
    for (const timer of debounceTimers.current.values()) {
      clearTimeout(timer);
    }
    debounceTimers.current.clear();
  }, []);

  return {
    optimizedRequest,
    invalidateCache,
    invalidateCachePattern,
    getCacheStats,
    cleanup,
  };
};

// Hook pour le cache persistant
export const usePersistentCache = () => {
  const getCachedData = useCallback(async <T>(key: string): Promise<T | null> => {
    try {
      const cached = await AsyncStorage.getItem(`cache_${key}`);
      if (cached) {
        const entry: CacheEntry<T> = JSON.parse(cached);
        if (entry.expiresAt > Date.now()) {
          return entry.data;
        } else {
          await AsyncStorage.removeItem(`cache_${key}`);
        }
      }
    } catch (error) {
      console.warn('Erreur lors de la lecture du cache:', error);
    }
    return null;
  }, []);

  const setCachedData = useCallback(async <T>(
    key: string, 
    data: T, 
    duration: number = API_OPTIMIZATION_CONFIG.DEFAULT_CACHE_DURATION
  ) => {
    try {
      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        expiresAt: Date.now() + duration,
        key,
      };
      await AsyncStorage.setItem(`cache_${key}`, JSON.stringify(entry));
    } catch (error) {
      console.warn('Erreur lors de l\'écriture du cache:', error);
    }
  }, []);

  const clearCache = useCallback(async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.warn('Erreur lors du nettoyage du cache:', error);
    }
  }, []);

  return {
    getCachedData,
    setCachedData,
    clearCache,
  };
};

// Configuration des endpoints pour l'optimisation
export const ENDPOINT_CONFIG = {
  // Endpoints avec cache long (données statiques)
  STATIC_ENDPOINTS: [
    'categories',
    'payment-methods',
    'expense-types',
    'user-profile',
  ],
  
  // Endpoints avec cache court (données dynamiques)
  DYNAMIC_ENDPOINTS: [
    'orders',
    'products',
    'expenses',
    'dashboard',
    'statistics',
  ],
  
  // Endpoints sans cache
  NO_CACHE_ENDPOINTS: [
    'auth',
    'logout',
    'upload',
    'delete',
  ],
};

// Hook pour la configuration automatique des endpoints
export const useEndpointConfig = (endpoint: string) => {
  return useMemo(() => {
    if (ENDPOINT_CONFIG.STATIC_ENDPOINTS.some(e => endpoint.includes(e))) {
      return {
        cache: true,
        cacheDuration: API_OPTIMIZATION_CONFIG.STATIC_CACHE_DURATION,
        retry: true,
        debounce: false,
      };
    }
    
    if (ENDPOINT_CONFIG.DYNAMIC_ENDPOINTS.some(e => endpoint.includes(e))) {
      return {
        cache: true,
        cacheDuration: API_OPTIMIZATION_CONFIG.DYNAMIC_CACHE_DURATION,
        retry: true,
        debounce: true,
      };
    }
    
    if (ENDPOINT_CONFIG.NO_CACHE_ENDPOINTS.some(e => endpoint.includes(e))) {
      return {
        cache: false,
        retry: true,
        debounce: false,
      };
    }
    
    // Configuration par défaut
    return {
      cache: true,
      cacheDuration: API_OPTIMIZATION_CONFIG.DEFAULT_CACHE_DURATION,
      retry: true,
      debounce: false,
    };
  }, [endpoint]);
};
