import React, { useCallback, useMemo } from "react";
import { Animated, Text, View } from "react-native";
import { connect, ConnectedProps } from "react-redux";
import { COLORS } from "../constants/constants";
import { RootState } from "../redux/root";

// Optimisation : Mémoriser la fonction d'animation
const animateTo = useCallback(({
  value,
  toValue,
  duration = 300,
}: {
  value: Animated.Value;
  toValue: number;
  duration?: number;
}) => {
  return Animated.timing(value, {
    toValue,
    duration,
    useNativeDriver: true, // Optimisation : Utiliser le driver natif
  });
}, []);

// Optimisation : Mémoriser la fonction d'animation parallèle
const animateParallel = useCallback(({
  anim1,
  anim2,
}: {
  anim1: Animated.CompositeAnimation;
  anim2: Animated.CompositeAnimation;
}) => {
  Animated.parallel([anim1, anim2], { stopTogether: true }).start();
}, []);

const HorsConnectionModal = React.memo(({ connected }: PropsFromRedux) => {
  // Optimisation : Mémoriser les valeurs d'animation
  const enrollBottom = React.useRef(new Animated.Value(0)).current;
  const enrollOpacity = React.useRef(new Animated.Value(0)).current;

  // Optimisation : Mémoriser l'effet d'animation
  React.useEffect(() => {
    if (connected) {
      animateParallel({
        anim1: animateTo({ value: enrollBottom, toValue: 0 }),
        anim2: animateTo({ value: enrollOpacity, toValue: 0 }),
      });
    } else {
      animateParallel({
        anim1: animateTo({ value: enrollBottom, toValue: 25 }),
        anim2: animateTo({ value: enrollOpacity, toValue: 1 }),
      });
    }
  }, [connected, enrollBottom, enrollOpacity]);

  // Optimisation : Mémoriser les styles
  const containerStyle = useMemo(() => ({
    backgroundColor: COLORS.app3,
    opacity: enrollOpacity,
    position: "relative" as const,
    height: enrollBottom,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    overflow: "hidden" as const,
  }), [enrollOpacity, enrollBottom]);

  const contentStyle = useMemo(() => ({
    paddingHorizontal: 10,
    flexDirection: "row" as const,
    alignItems: "center" as const,
  }), []);

  const textStyle = useMemo(() => ({
    fontSize: 10,
    textAlign: "center" as const,
    fontWeight: "bold" as const,
    color: "#FFF",
  }), []);

  return (
    <Animated.View style={containerStyle}>
      <View style={contentStyle}>
        <Text style={textStyle}>
          Aucune connexion
        </Text>
      </View>
    </Animated.View>
  );
});

HorsConnectionModal.displayName = 'HorsConnectionModal';

const mapStateToProps = (state: RootState) => ({
  connected: state.status.status,
});
const connector = connect(mapStateToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

export default connector(HorsConnectionModal);
