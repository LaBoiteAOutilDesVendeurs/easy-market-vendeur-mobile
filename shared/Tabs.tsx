import React, { ReactElement, useCallback, useMemo } from "react"
import { Animated, TouchableOpacity, View } from "react-native"
import { FdbView } from "../components/Utils"
import { DIMENSIONS } from "../constants/constants"
import { BoldText } from "./Texts"

const Tabs = React.memo(({
  children,
  items,
}: {
  children: Array<ReactElement>
  items: string[]
}) => {
  const { width } = DIMENSIONS
  
  // Optimisation : Mémoriser les calculs de dimensions
  const dimensions = useMemo(() => {
    const indicatorWidth = (width - 30 - 5 * items.length) / items.length;
    return { indicatorWidth };
  }, [width, items.length]);

  // Optimisation : Mémoriser les valeurs d'animation
  const index = React.useRef(new Animated.Value(0)).current;
  const animation = React.useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = React.useState(0);

  // Optimisation : Mémoriser la configuration d'animation
  const animationConfig = useMemo(() => ({
    useNativeDriver: true, // Optimisation : Utiliser le driver natif
    tension: 100,
    friction: 8,
  }), []);

  // Optimisation : Mémoriser l'effet d'animation
  React.useEffect(() => {
    Animated.spring(animation, {
      toValue: index,
      ...animationConfig,
    }).start();
  }, [animation, index, animationConfig]);

  // Optimisation : Mémoriser les interpolations
  const indicatorX = useMemo(() => {
    if (items.length <= 1) return 0;
    
    return animation.interpolate({
      inputRange: items.map((_, i) => i),
      outputRange: items.map((_, i) => i * dimensions.indicatorWidth),
      extrapolate: "clamp",
    });
  }, [animation, items, dimensions.indicatorWidth]);

  const translateX = useMemo(() => {
    if (items.length <= 1) return new Animated.Value(0);
    
    return animation.interpolate({
      inputRange: items.map((_, i) => i),
      outputRange: items.map((_, i) => -i * width),
      extrapolate: "clamp",
    });
  }, [animation, items, width]);

  // Optimisation : Mémoriser la fonction de changement d'onglet
  const handleTabPress = useCallback((ind: number) => {
    setCurrentIndex(ind);
    index.setValue(ind);
  }, [index]);

  // Optimisation : Mémoriser les styles
  const containerStyle = useMemo(() => ({
    width: width * items.length,
    flex: 1,
  }), [width, items.length]);

  const headerStyle = useMemo(() => ({
    paddingHorizontal: 15,
    paddingVertical: 10,
  }), []);

  const tabsContainerStyle = useMemo(() => ({
    flexDirection: "row" as const,
    alignItems: "center" as const,
    width: width - 30,
    justifyContent: "space-between" as const,
  }), [width]);

  const indicatorStyle = useMemo(() => {
    let alignItems: "flex-start" | "center" | "flex-end";
    if (currentIndex === 0) {
      alignItems = "flex-start";
    } else if (currentIndex === 1) {
      alignItems = "center";
    } else {
      alignItems = "flex-end";
    }

    return {
      transform: [{ translateX: indicatorX }],
      width: dimensions.indicatorWidth,
      height: 2,
      bottom: -5,
      borderRadius: 15,
      position: "absolute" as "absolute",
      alignItems,
    };
  }, [indicatorX, dimensions.indicatorWidth, currentIndex]);

  const indicatorBarStyle = useMemo(() => ({
    backgroundColor: "#F2C94C",
    height: 2,
    width: dimensions.indicatorWidth / 2,
    marginRight: currentIndex === 1 ? 15 : 0,
  }), [dimensions.indicatorWidth, currentIndex]);

  const tabItemStyle = useMemo(() => ({
    paddingHorizontal: 5,
    paddingVertical: 10,
  }), []);

  const textStyle = useMemo(() => ({
    fontSize: 12,
    fontWeight: "bold" as const,
    fontFamily: "Montserrat",
  }), []);

  const contentStyle = useMemo(() => ({
    flexDirection: "row" as const,
    transform: [{ translateX }],
  }), [translateX]);

  const childContainerStyle = useMemo(() => ({
    width,
    paddingHorizontal: 15,
    flex: 1,
  }), [width]);

  return (
    <View style={containerStyle}>
      <View style={headerStyle}>
        <View style={tabsContainerStyle}>
          <Animated.View style={indicatorStyle}>
            <FdbView style={indicatorBarStyle}>
              <BoldText />
            </FdbView>
          </Animated.View>
          {items.map((i, ind: number) => {
            const color = animation.interpolate({
              inputRange: [ind - 1, ind, ind + 1],
              extrapolate: "clamp",
              outputRange: ["#757F8C", "#000", "#757F8C"],
            });
            return (
              <TouchableOpacity
                key={i}
                onPress={() => handleTabPress(ind)}
              >
                <View style={tabItemStyle}>
                  <Animated.Text
                    style={[
                      textStyle,
                      { color }
                    ]}
                  >
                    {i}
                  </Animated.Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      <Animated.View style={contentStyle}>
        {children.map((child, index) => (
          <View style={childContainerStyle} key={index}>
            {currentIndex === index && child}
          </View>
        ))}
      </Animated.View>
    </View>
  );
});

Tabs.displayName = 'Tabs';

export default Tabs
