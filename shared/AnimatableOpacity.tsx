import React, { ReactNode, useCallback, useMemo } from "react";
import { Animated } from "react-native";

export interface AnimatableOpacityProps {
  visible: boolean;
  visibleOpacity?: number;
  hiddenOpacity?: number;
  children: ReactNode;
  delay?: number;
}

const AnimatableOpacity = React.memo(({
  visible,
  visibleOpacity = 1,
  hiddenOpacity = 0,
  delay = 0,
  children,
}: AnimatableOpacityProps) => {
  // Optimisation : Mémoriser la valeur d'opacité pour éviter les re-créations
  const opacity = React.useRef(new Animated.Value(0)).current;
  
  // Optimisation : Mémoriser la configuration de l'animation
  const animationConfig = useMemo(() => ({
    useNativeDriver: true,
    duration: 400,
  }), []);

  // Optimisation : Mémoriser la fonction d'animation
  const animateOpacity = useCallback((toValue: number) => {
    Animated.timing(opacity, {
      toValue,
      delay,
      ...animationConfig,
    }).start();
  }, [opacity, delay, animationConfig]);

  React.useEffect(() => {
    const targetOpacity = visible ? visibleOpacity : hiddenOpacity;
    animateOpacity(targetOpacity);
  }, [visible, visibleOpacity, hiddenOpacity, animateOpacity]);

  // Optimisation : Mémoriser le style pour éviter les re-renders
  const animatedStyle = useMemo(() => ({ opacity }), [opacity]);

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
});

AnimatableOpacity.displayName = 'AnimatableOpacity';

export default AnimatableOpacity;
