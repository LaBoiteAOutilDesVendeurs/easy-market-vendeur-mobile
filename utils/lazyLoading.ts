import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Configuration pour le lazy loading
export const LAZY_LOADING_CONFIG = {
  // Délai avant de charger les composants lourds (en ms)
  LOAD_DELAY: 100,
  
  // Composants à charger immédiatement (critiques)
  CRITICAL_COMPONENTS: [
    'home',
    'login',
    'profile',
  ],
  
  // Composants à charger de manière paresseuse
  LAZY_COMPONENTS: [
    'detail-product',
    'add-product',
    'signature',
    'file-viewer',
    'chart',
    'camera',
    'image-picker',
    'document-picker',
    'webview',
  ],
};

// Hook pour le lazy loading conditionnel
export const useLazyLoading = (componentName: string, shouldLoad: boolean = true) => {
  const isCritical = useMemo(() => 
    LAZY_LOADING_CONFIG.CRITICAL_COMPONENTS.includes(componentName),
    [componentName]
  );

  const shouldLazyLoad = useMemo(() => 
    !isCritical && 
    LAZY_LOADING_CONFIG.LAZY_COMPONENTS.includes(componentName) && 
    shouldLoad,
    [isCritical, componentName, shouldLoad]
  );

  return {
    isCritical,
    shouldLazyLoad,
    loadDelay: LAZY_LOADING_CONFIG.LOAD_DELAY,
  };
};

// Hook pour le preloading des composants
export const usePreloadComponent = () => {
  const preloadComponent = useCallback(async (importFn: () => Promise<any>) => {
    try {
      // Précharger le composant en arrière-plan
      const module = await importFn();
      return module;
    } catch (error) {
      console.warn('Erreur lors du préchargement:', error);
      return null;
    }
  }, []);

  return { preloadComponent };
};

// Hook pour le lazy loading avec intersection observer
export const useIntersectionLazyLoading = (threshold: number = 0.1) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasLoaded) {
          setIsVisible(true);
          setHasLoaded(true);
        }
      },
      { threshold }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [threshold, hasLoaded]);

  return { elementRef, isVisible, hasLoaded };
};

// Utilitaires pour le code splitting
export const createLazyComponent = <T extends React.ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  fallback?: React.ComponentType
) => {
  return React.lazy(importFn);
};

// Hook pour le lazy loading avec retry
export const useLazyComponentWithRetry = (
  importFn: () => Promise<any>,
  maxRetries: number = 3
) => {
  const [Component, setComponent] = useState<React.ComponentType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const loadComponent = useCallback(async () => {
    if (loading || Component) return;

    setLoading(true);
    setError(null);

    try {
      const module = await importFn();
      setComponent(() => module.default || module);
      setLoading(false);
    } catch (err) {
      setError(err as Error);
      setLoading(false);
      
      if (retryCount < maxRetries) {
        setRetryCount(prev => prev + 1);
        // Retry après un délai
        setTimeout(() => {
          loadComponent();
        }, 1000 * (retryCount + 1));
      }
    }
  }, [importFn, loading, Component, retryCount, maxRetries]);

  const retry = useCallback(() => {
    setRetryCount(0);
    setError(null);
    loadComponent();
  }, [loadComponent]);

  useEffect(() => {
    loadComponent();
  }, [loadComponent]);

  return { Component, loading, error, retry, retryCount };
};

// Configuration pour le bundle splitting
export const BUNDLE_SPLITTING_CONFIG = {
  // Taille minimale du chunk pour le splitting
  MIN_CHUNK_SIZE: 20000, // 20KB
  
  // Composants à inclure dans le chunk principal
  MAIN_CHUNK: [
    'home',
    'login',
    'profile',
    'orders',
    'products',
  ],
  
  // Composants à séparer en chunks
  SEPARATE_CHUNKS: [
    'detail-product',
    'add-product',
    'signature',
    'file-viewer',
    'charts',
    'camera',
    'image-picker',
    'document-picker',
    'webview',
    'bluetooth',
  ],
};

// Hook pour optimiser le bundle
export const useBundleOptimization = () => {
  const getChunkName = useCallback((componentName: string) => {
    if (BUNDLE_SPLITTING_CONFIG.MAIN_CHUNK.includes(componentName)) {
      return 'main';
    }
    
    if (BUNDLE_SPLITTING_CONFIG.SEPARATE_CHUNKS.includes(componentName)) {
      return componentName;
    }
    
    return 'common';
  }, []);

  const shouldSplitChunk = useCallback((componentName: string) => {
    return BUNDLE_SPLITTING_CONFIG.SEPARATE_CHUNKS.includes(componentName);
  }, []);

  return {
    getChunkName,
    shouldSplitChunk,
  };
};
