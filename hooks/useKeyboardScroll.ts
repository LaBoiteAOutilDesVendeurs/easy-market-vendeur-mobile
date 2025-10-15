import { useCallback, useRef } from 'react';
import { ScrollView } from 'react-native';

export const useKeyboardScroll = () => {
  const scrollViewRef = useRef<ScrollView>(null);

  const scrollToInput = useCallback((inputY?: number) => {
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
  }, []);

  const scrollToTop = useCallback(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: true });
    }
  }, []);

  const scrollToBottom = useCallback(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, []);

  return {
    scrollViewRef,
    scrollToInput,
    scrollToTop,
    scrollToBottom,
  };
};

export default useKeyboardScroll;
