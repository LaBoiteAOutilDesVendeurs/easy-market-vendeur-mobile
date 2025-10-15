import React, { useRef } from 'react';
import { Platform, ScrollView, ScrollViewProps } from 'react-native';

interface ManualKeyboardScrollViewProps extends ScrollViewProps {
  children: React.ReactNode;
  enableAutoScroll?: boolean; // Prop pour contrôler le scroll automatique
}

export const ManualKeyboardScrollView: React.FC<ManualKeyboardScrollViewProps> = ({
  children,
  enableAutoScroll = false, // Par défaut, pas de scroll automatique
  ...props
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  // Fonction pour scroller manuellement si nécessaire
  const scrollToInput = (inputY?: number) => {
    if (scrollViewRef.current && inputY !== undefined) {
      // Calculer la position de défilement pour centrer l'input
      const scrollY = Math.max(0, inputY - 200); // 200px de marge depuis le haut
      
      scrollViewRef.current.scrollTo({
        y: scrollY,
        animated: true,
      });
    } else if (scrollViewRef.current) {
      // Si pas de position spécifique, défiler vers le bas
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  };

  return (
    <ScrollView
      ref={scrollViewRef}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      contentInsetAdjustmentBehavior="automatic"
      {...props}
    >
      {children}
    </ScrollView>
  );
};

export default ManualKeyboardScrollView;
