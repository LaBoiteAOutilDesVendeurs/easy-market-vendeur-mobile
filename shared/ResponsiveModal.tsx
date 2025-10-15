import React from 'react';
import { Dimensions, DimensionValue, Platform } from 'react-native';
import ModalContainer from './ModalContainer';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Définir les breakpoints pour différentes tailles d'écran
const getScreenSize = () => {
  const minDimension = Math.min(screenWidth, screenHeight);
  const maxDimension = Math.max(screenWidth, screenHeight);
  
  if (minDimension >= 768) {
    return 'tablet';
  } else if (minDimension >= 414) {
    return 'large-phone';
  } else if (minDimension >= 375) {
    return 'medium-phone';
  } else {
    return 'small-phone';
  }
};

// Configuration responsive pour les modals
const getModalConfig = (screenSize: string) => {
  const configs = {
    'tablet': {
      width: '80%' as DimensionValue,
      height: '75%' as DimensionValue,
      maxWidth: (Platform.OS === "web" ? 800 : '85%') as DimensionValue,
      minWidth: '70%' as DimensionValue,
      maxHeight: '85%' as DimensionValue,
      minHeight: '60%' as DimensionValue,
    },
    'large-phone': {
      width: '90%' as DimensionValue,
      height: '85%' as DimensionValue,
      maxWidth: (Platform.OS === "web" ? 700 : '95%') as DimensionValue,
      minWidth: '85%' as DimensionValue,
      maxHeight: '90%' as DimensionValue,
      minHeight: '55%' as DimensionValue,
    },
    'medium-phone': {
      width: '92%' as DimensionValue,
      height: '88%' as DimensionValue,
      maxWidth: (Platform.OS === "web" ? 650 : '96%') as DimensionValue,
      minWidth: '88%' as DimensionValue,
      maxHeight: '92%' as DimensionValue,
      minHeight: '60%' as DimensionValue,
    },
    'small-phone': {
      width: '95%' as DimensionValue,
      height: '90%' as DimensionValue,
      maxWidth: (Platform.OS === "web" ? 600 : '98%') as DimensionValue,
      minWidth: '90%' as DimensionValue,
      maxHeight: '95%' as DimensionValue,
      minHeight: '65%' as DimensionValue,
    },
  };
  
  return configs[screenSize as keyof typeof configs] || configs['medium-phone'];
};

interface ResponsiveModalProps {
  visible: boolean;
  onRequestClose: () => void;
  children: React.ReactNode;
  size?: 'small' | 'medium' | 'large' | 'fullscreen';
  style?: any;
}

export const ResponsiveModal: React.FC<ResponsiveModalProps> = ({
  visible,
  onRequestClose,
  children,
  size = 'medium',
  style,
}) => {
  const screenSize = getScreenSize();
  const baseConfig = getModalConfig(screenSize);
  
  // Ajuster selon la taille demandée
  const sizeMultipliers = {
    'small': { width: 0.7, height: 0.6 },
    'medium': { width: 1, height: 1 },
    'large': { width: 1.1, height: 1.1 },
    'fullscreen': { width: 1.2, height: 1.2 },
  };
  
  const multiplier = sizeMultipliers[size];
  
  // Calculer les dimensions finales
  const finalConfig = {
    ...baseConfig,
    width: typeof baseConfig.width === 'string' 
      ? `${parseFloat(baseConfig.width) * multiplier.width}%` as DimensionValue
      : (baseConfig.width as number) * multiplier.width,
    height: typeof baseConfig.height === 'string'
      ? `${parseFloat(baseConfig.height) * multiplier.height}%` as DimensionValue
      : (baseConfig.height as number) * multiplier.height,
  };
  
  return (
    <ModalContainer
      visible={visible}
      onRequestClose={onRequestClose}
      {...finalConfig}
      style={style}
    >
      {children}
    </ModalContainer>
  );
};

export default ResponsiveModal;
