import { useTheme } from "@rneui/themed";
import React, { useEffect, useState } from "react";
import { Appearance } from "react-native";
import { useAppDispatch } from "../redux/root";
import { setStatusBarProps } from "../redux/slices/status-bar.slice";
export function useColorScheme() {
  const [scheme, setScheme] = useState(Appearance.getColorScheme());

  useEffect(() => {
    const subs = Appearance.addChangeListener((pref) => {
      setScheme(pref.colorScheme);
    });
    return () => subs.remove();
  }, []);
  return scheme;
}

export const useIsDarkMode = () => {
  const colorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(colorScheme === "dark");
  useEffect(() => {
    setIsDark(colorScheme === "dark");
  }, [colorScheme]);
  return isDark;
};

export function useChangeStatusBar(style: "white" | "bg" | "primary") {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  React.useEffect(() => {
    if (style === "white") {
      dispatch(
        setStatusBarProps({
          style: "dark",
          bg: "#FFF",
        })
      );
    } else if (style === "primary") {
      dispatch(
        setStatusBarProps({
          style: "light",
          bg: theme.colors.primary,
        })
      );
    } else {
      dispatch(
        setStatusBarProps({
          style: "dark",
          bg: theme.colors.background,
        })
      );
    }
    return () => {
      dispatch(
        setStatusBarProps({
          style: "dark",
          bg: theme.colors.background,
        })
      );
    };
  }, []);
  return null;
}
