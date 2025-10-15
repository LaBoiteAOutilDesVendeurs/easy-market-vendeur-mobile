import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, Keyboard, Platform, ScrollView, ScrollViewProps } from 'react-native';

const { height: screenHeight } = Dimensions.get('window');

interface SmartKeyboardScrollViewProps extends ScrollViewProps {
  children: React.ReactNode;
  extraScrollHeight?: number;
  enableSmartScroll?: boolean; // Nouvelle prop pour activer/désactiver le scroll intelligent
}

export const SmartKeyboardScrollView: React.FC<SmartKeyboardScrollViewProps> = ({
  children,
  extraScrollHeight = 20,
  enableSmartScroll = true,
  ...props
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (e) => {
        const keyboardHeight = e.endCoordinates.height;
        setKeyboardHeight(keyboardHeight);
        setIsKeyboardVisible(true);
        
        if (enableSmartScroll && contentHeight > 0) {
          // Délai pour permettre au clavier de s'afficher complètement
          setTimeout(() => {
            const availableHeight = screenHeight - keyboardHeight;
            
            // Si le contenu du ScrollView est plus grand que l'espace disponible
            // et que le clavier masque une partie du contenu, alors on scroll
            if (contentHeight > availableHeight) {
              // Scroll seulement si nécessaire
              const scrollAmount = Math.max(0, contentHeight - availableHeight + extraScrollHeight);
              scrollViewRef.current?.scrollTo({ y: scrollAmount, animated: true });
            }
          }, 100);
        }
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
        setIsKeyboardVisible(false);
        
        if (enableSmartScroll) {
          // Optionnel : remettre en haut quand le clavier se ferme
          // setTimeout(() => {
          //   if (scrollViewRef.current) {
          //     scrollViewRef.current.scrollTo({ y: 0, animated: true });
          //   }
          // }, 100);
        }
      }
    );

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, [enableSmartScroll, extraScrollHeight, contentHeight]);

  return (
    <ScrollView
      ref={scrollViewRef}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      contentInsetAdjustmentBehavior="automatic"
      onContentSizeChange={(contentWidth, contentHeight) => {
        setContentHeight(contentHeight);
      }}
      {...props}
    >
      {children}
    </ScrollView>
  );
};

export default SmartKeyboardScrollView;
