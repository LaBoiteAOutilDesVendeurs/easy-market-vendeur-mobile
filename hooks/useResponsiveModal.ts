import { useEffect, useState } from 'react';
import { Dimensions, Platform } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export interface ModalDimensions {
  width: string | number;
  height: string | number;
  maxWidth: string | number;
  minWidth: string | number;
  maxHeight: string | number;
  minHeight: string | number;
}

export const useResponsiveModal = (size: 'small' | 'medium' | 'large' | 'fullscreen' = 'medium') => {
  const [dimensions, setDimensions] = useState<ModalDimensions>(() => {
    return calculateModalDimensions(size);
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(calculateModalDimensions(size, window.width, window.height));
    });

    return () => subscription?.remove();
  }, [size]);

  return dimensions;
};

const calculateModalDimensions = (
  size: 'small' | 'medium' | 'large' | 'fullscreen',
  width = screenWidth,
  height = screenHeight
): ModalDimensions => {
  const minDimension = Math.min(width, height);
  const maxDimension = Math.max(width, height);
  
  // Déterminer la taille d'écran
  let screenType: 'small' | 'medium' | 'large' | 'tablet' = 'small';
  
  if (minDimension >= 768) {
    screenType = 'tablet';
  } else if (minDimension >= 414) {
    screenType = 'large';
  } else if (minDimension >= 375) {
    screenType = 'medium';
  }
  
  // Configuration de base selon la taille d'écran
  const baseConfigs = {
    small: {
      width: '95%',
      height: '90%',
      maxWidth: Platform.OS === "web" ? 600 : '98%',
      minWidth: '90%',
      maxHeight: '95%',
      minHeight: '65%',
    },
    medium: {
      width: '92%',
      height: '88%',
      maxWidth: Platform.OS === "web" ? 650 : '96%',
      minWidth: '88%',
      maxHeight: '92%',
      minHeight: '60%',
    },
    large: {
      width: '90%',
      height: '85%',
      maxWidth: Platform.OS === "web" ? 700 : '95%',
      minWidth: '85%',
      maxHeight: '90%',
      minHeight: '55%',
    },
    tablet: {
      width: '80%',
      height: '75%',
      maxWidth: Platform.OS === "web" ? 800 : '85%',
      minWidth: '70%',
      maxHeight: '85%',
      minHeight: '60%',
    },
  };
  
  const baseConfig = baseConfigs[screenType];
  
  // Multiplicateurs selon la taille demandée
  const sizeMultipliers = {
    small: { width: 0.7, height: 0.6 },
    medium: { width: 1, height: 1 },
    large: { width: 1.1, height: 1.1 },
    fullscreen: { width: 1.2, height: 1.2 },
  };
  
  const multiplier = sizeMultipliers[size];
  
  // Calculer les dimensions finales
  return {
    width: typeof baseConfig.width === 'string' 
      ? `${parseFloat(baseConfig.width) * multiplier.width}%`
      : baseConfig.width * multiplier.width,
    height: typeof baseConfig.height === 'string'
      ? `${parseFloat(baseConfig.height) * multiplier.height}%`
      : baseConfig.height * multiplier.height,
    maxWidth: baseConfig.maxWidth,
    minWidth: baseConfig.minWidth,
    maxHeight: baseConfig.maxHeight,
    minHeight: baseConfig.minHeight,
  };
};

export default useResponsiveModal;
