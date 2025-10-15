import React, { ReactElement, useCallback, useMemo } from 'react';

import {
  Animated,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS } from '../constants/constants';
import { TouchableComponent } from './Input';
import MyIcon from './MyIcon';
import { BoldText } from './Texts';

const DIMENSIONS = Dimensions.get('window');
type ProgressStepsProps = {
  children: Array<ReactElement>;
  onFinish: () => any;
  containerStyle?: ViewStyle;
  indicatorHeight?: number;
  indicatorColor?: string;
  indicatorContainerStyle?: ViewStyle;
};

const ProgressSteps = React.memo(({
  children,
  onFinish,
  containerStyle,
  indicatorHeight = 40,
  indicatorColor = '#000',
  indicatorContainerStyle,
}: ProgressStepsProps) => {
  // Optimisation : Normaliser les enfants en tableau
  const normalizedChildren = useMemo(() => 
    Array.isArray(children) ? children : [children], 
    [children]
  );

  // Optimisation : Mémoriser les valeurs d'animation
  const animation = React.useRef(new Animated.Value(0)).current;
  const index = React.useRef(new Animated.Value(0)).current;
  const [curentIndex, setCurrentIndex] = React.useState(0);

  // Optimisation : Mémoriser la configuration d'animation
  const animationConfig = useMemo(() => ({
    duration: 400,
    useNativeDriver: true, // Optimisation : Utiliser le driver natif
  }), []);

  // Optimisation : Mémoriser la fonction onNext
  const onNext = useCallback(
    (nextIndex: number) => {
      setTimeout(() => {
        if (normalizedChildren.length === nextIndex) {
          onFinish();
        } else {
          setCurrentIndex(nextIndex);
          index.setValue(nextIndex);
        }
      }, 150);
    },
    [normalizedChildren.length, onFinish],
  );

  // Optimisation : Mémoriser l'effet d'animation
  React.useEffect(() => {
    Animated.timing(animation, {
      toValue: index,
      ...animationConfig,
    }).start();
  }, [animation, index, animationConfig]);

  const { width } = DIMENSIONS;
  const { length } = normalizedChildren;
  
  // Optimisation : Mémoriser les interpolations
  const translateX = useMemo(() => {
    if (length <= 1) return new Animated.Value(0);
    
    return animation.interpolate({
      inputRange: normalizedChildren.map((_, index) => index),
      outputRange: normalizedChildren.map((_, index) => index * -width),
      extrapolate: 'clamp',
    });
  }, [animation, normalizedChildren, width, length]);

  const isEnd = curentIndex + 1 === length;

  // Optimisation : Mémoriser le style du conteneur animé
  const animatedContainerStyle = useMemo(() => ({
    flexDirection: 'row' as const,
    width: width * length,
    flex: 1,
    transform: [{ translateX }],
  }), [width, length, translateX]);

  // Optimisation : Mémoriser le style des éléments enfants
  const childStyle = useMemo(() => ({
    width,
    flex: 1,
  }), [width]);

  return (
    <View style={{ flex: 1, ...containerStyle }}>
      <Indicators
        curentIndex={curentIndex}
        width={width - 30}
        indicatorColor={indicatorColor}
        indicatorHeight={indicatorHeight}
        onNext={onNext}
        items={normalizedChildren}
        indicatorContainerStyle={indicatorContainerStyle}
        animation={animation}
      />
      <Animated.View style={animatedContainerStyle}>
        {normalizedChildren.map((child, index) => (
          <View
            style={childStyle}
            key={index}
          >
            {React.cloneElement(child, {
              ...(child.props as any),
              onNext: () => onNext(curentIndex + 1),
              isEnd,
            })}
          </View>
        ))}
      </Animated.View>
    </View>
  );
});

ProgressSteps.displayName = 'ProgressSteps';

export default ProgressSteps;

type IndicatorProps = {
  width: number;
  items: any[];
  animation: Animated.Value;
  curentIndex: number;
  onNext?: (nextIndex: number) => any;
  indicatorColor: string;
  indicatorHeight: number;
  indicatorContainerStyle?: ViewStyle;
};

const Indicators = React.memo(({
  width,
  items,
  animation,
  curentIndex,
  onNext,
  indicatorColor,
  indicatorHeight,
  indicatorContainerStyle,
}: IndicatorProps) => {
  // Optimisation : Mémoriser la fonction onGoToIndex
  const onGoToIndex = useCallback(
    (index: number) => {
      if (index >= curentIndex) return;
      if (onNext) {
        onNext(index);
      }
    },
    [curentIndex, onNext],
  );

  // Optimisation : Mémoriser les calculs de dimensions
  const dimensions = useMemo(() => {
    const SPACING = items.length * 10;
    const itemWidth = (width - SPACING) / items.length;
    return { SPACING, itemWidth };
  }, [items.length, width]);

  // Optimisation : Mémoriser le style du conteneur
  const containerStyle = useMemo(() => [
    {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      width,
      alignSelf: 'center' as const,
    },
    indicatorContainerStyle,
  ], [width, indicatorContainerStyle]);

  // Optimisation : Mémoriser le style des indicateurs
  const indicatorStyle = useMemo(() => ({
    marginHorizontal: 5,
    width: dimensions.itemWidth,
    height: indicatorHeight,
  }), [dimensions.itemWidth, indicatorHeight]);

  // Optimisation : Mémoriser le style de fond
  const backgroundStyle = useMemo(() => ({
    width: dimensions.itemWidth,
    height: indicatorHeight,
    backgroundColor: indicatorColor,
    opacity: 0.3,
  }), [dimensions.itemWidth, indicatorHeight, indicatorColor]);

  return (
    <View style={containerStyle}>
      {items.map((_, index) => (
        <TouchableOpacity key={index} onPress={() => onGoToIndex(index)}>
          <View style={indicatorStyle}>
            <View style={backgroundStyle} />
            <Animated.View
              style={{
                ...StyleSheet.absoluteFillObject,
                width: animation.interpolate({
                  inputRange: [index - 1, index, index + 1],
                  outputRange: [0, dimensions.itemWidth, dimensions.itemWidth],
                  extrapolate: 'clamp',
                }),
                backgroundColor: indicatorColor,
              }}
            />
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
});

Indicators.displayName = 'Indicators';

const SPACE = DIMENSIONS.width * 0.02;

export const NextButton = React.memo(({
  onPress,
  title = 'CONTINUER',
}: {
  onPress?: () => any;
  title?: string;
}) => {
  // Optimisation : Mémoriser la taille du bouton
  const size = useMemo(() => DIMENSIONS.height * 0.08, []);

  // Optimisation : Mémoriser les styles
  const containerStyle = useMemo(() => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: SPACE,
    marginVertical: SPACE,
  }), []);

  const buttonStyle = useMemo(() => ({
    width: size,
    height: size,
    borderRadius: size / 2,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginLeft: 22,
    backgroundColor: COLORS.app1,
  }), [size]);

  const textStyle = useMemo(() => ({ fontSize: 18 }), []);

  const iconSize = useMemo(() => size * 0.5, [size]);

  return (
    <TouchableComponent onPress={onPress}>
      <View style={containerStyle}>
        <BoldText style={textStyle}>{title}</BoldText>
        <View style={buttonStyle}>
          <MyIcon
            name="right"
            type="antdesign"
            color="#FFF"
            size={iconSize}
          />
        </View>
      </View>
    </TouchableComponent>
  );
});

NextButton.displayName = 'NextButton';
