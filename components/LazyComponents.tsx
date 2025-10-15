import React, { Suspense, lazy } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NormalText } from '../shared/Texts';
import { FdbView } from './Utils';

// Composant de chargement optimisé
const LoadingSpinner = React.memo(() => (
  <FdbView flex ai="center" jc="center" py={20}>
    <ActivityIndicator size="large" color="#E58924" />
    <NormalText style={{ marginTop: 10, color: '#666' }}>
      Chargement...
    </NormalText>
  </FdbView>
));

LoadingSpinner.displayName = 'LoadingSpinner';

// Wrapper pour le lazy loading avec Suspense
export const LazyWrapper = React.memo(({ 
  children, 
  fallback = <LoadingSpinner /> 
}: { 
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) => (
  <Suspense fallback={fallback}>
    {children}
  </Suspense>
));

LazyWrapper.displayName = 'LazyWrapper';

// Composants lourds chargés de manière paresseuse
export const LazyBarChart = lazy(() => 
  import('react-native-chart-kit').then(module => ({
    default: module.BarChart
  }))
);

export const LazySignatureView = lazy(() => 
  import('../components/react-native-signature-capture-view').then(module => ({
    default: module.SignatureView
  }))
);

export const LazyImagePicker = lazy(() => 
  import('../shared/image-picker/ImagePicker').then(module => ({
    default: module as any
  }))
);

export const LazyCamera = lazy(() => 
  import('expo-camera').then(module => ({
    default: module.CameraView as any
  }))
);

export const LazyDocumentPicker = lazy(() => 
  import('expo-document-picker').then(module => ({
    default: module as any
  }))
);

export const LazyWebView = lazy(() => 
  import('react-native-webview').then(module => ({
    default: module.WebView
  }))
);

// Composants d'écrans lourds
export const LazyDetailProduct = lazy(() => 
  import('../app/(tabs)/(products)/detail-product').then(module => ({
    default: module.default
  }))
);

export const LazyAddProduct = lazy(() => 
  import('../app/(tabs)/(products)/add-product').then(module => ({
    default: module.default
  }))
);

export const LazySignature = lazy(() => 
  import('../app/(profile)/signature').then(module => ({
    default: module.default
  }))
);

export const LazyFileViewer = lazy(() => 
  import('../app/file').then(module => ({
    default: module.default
  }))
);

// Hook pour le lazy loading conditionnel
export const useLazyComponent = (shouldLoad: boolean, importFn: () => Promise<any>) => {
  const [Component, setComponent] = React.useState<React.ComponentType<any> | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    if (shouldLoad && !Component && !loading) {
      setLoading(true);
      setError(null);
      
      importFn()
        .then((module) => {
          setComponent(() => module.default || module);
          setLoading(false);
        })
        .catch((err) => {
          setError(err);
          setLoading(false);
        });
    }
  }, [shouldLoad, Component, loading, importFn]);

  return { Component, loading, error };
};

// Composant d'erreur pour le lazy loading
export const LazyError = React.memo(({ 
  error, 
  onRetry 
}: { 
  error: Error; 
  onRetry?: () => void;
}) => (
  <FdbView flex ai="center" jc="center" py={20}>
    <NormalText style={{ color: '#D80027', textAlign: 'center', marginBottom: 10 }}>
      Erreur de chargement
    </NormalText>
    <NormalText style={{ color: '#666', textAlign: 'center', marginBottom: 15 }}>
      {error.message}
    </NormalText>
    {onRetry && (
      <NormalText 
        style={{ color: '#E58924', textAlign: 'center' }}
        onPress={onRetry}
      >
        Réessayer
      </NormalText>
    )}
  </FdbView>
));

LazyError.displayName = 'LazyError';
