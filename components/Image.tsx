import * as React from "react";
import { useMemo } from "react";
import { ImageProps, Platform, Image as ThemedImage } from "react-native";

type IProps = {
  uri?: string;
  source: number | { uri: string };
  placeholder?: number | { uri: string };
  loading?: boolean;
} & Pick<ImageProps, "resizeMode" | "style" | "onLoad" | "onError">;

function Image({ 
  uri, 
  source, 
  style, 
  resizeMode = "contain", 
  placeholder,
  loading = false,
  onLoad,
  onError 
}: IProps) {
  // Optimisation : Mémoriser la source pour éviter les re-renders
  const imageSource = useMemo(() => {
    if (uri) {
      return { uri };
    }
    return source;
  }, [uri, source]);

  // Optimisation : Cache des images sur le web
  const optimizedSource = useMemo(() => {
    if (Platform.OS === 'web' && typeof imageSource === 'object' && imageSource.uri) {
      try {
        // Vérifier que l'URI est une URL absolue valide avant de la traiter
        if (imageSource.uri.startsWith('http://') || imageSource.uri.startsWith('https://')) {
          const url = new URL(imageSource.uri);
          url.searchParams.set('cache', 'force-cache');
          return { uri: url.toString() };
        }
      } catch (error) {
        // Si la construction de l'URL échoue, utiliser la source originale
        console.warn('⚠️ [Image] URI invalide pour optimisation:', imageSource.uri);
      }
    }
    return imageSource;
  }, [imageSource]);

  return (
    <ThemedImage
      style={style}
      source={optimizedSource}
      resizeMode={resizeMode}
      onLoad={onLoad}
      onError={onError}
      // Optimisation : Lazy loading sur le web
      {...(Platform.OS === 'web' && { loading: 'lazy' })}
    />
  );
}

export default React.memo(Image);

