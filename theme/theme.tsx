import { Colors, createTheme, useTheme } from "@rneui/themed";
import { RecursivePartial } from "@rneui/themed/dist/config/theme";

export const AppColors: RecursivePartial<Colors> = {
  primary: "#E58924",
  secondary: "#05365F",
  background: "#FBF9F9",
  success: "#14B8AE",
  warning: "#FCAE3B",
  black: "#000",
  white: "#FFF",
  grey0: "#4B4C4D",
  green: "#20DF7F",
  grey1: "#F7F7F7",

};
export const useThemeColors = () => {
  return useTheme().theme.colors;
};

export function useTc() {
  return useThemeColors();
}
const theme = createTheme({
  darkColors: AppColors,
  lightColors: AppColors,
  spacing: {
    sm: 15,
    lg: 15,
    md: 15,
    xl: 15,
    xs: 15,
  },
  components: {
    Button: {
      buttonStyle: {
        height: 50,
        borderRadius: 7,
        paddingVertical: 0,
      },
      containerStyle: {
        borderRadius: 7,
      },
      disabledStyle: {
        opacity: 0.7,
      },
      disabledTitleStyle: {
        opacity: 0.7,
      },
      titleStyle: {
        color: "#FFF",
        fontFamily: "Montserrat",
        fontWeight: "700",
      },
    },
  },
});

export default theme;
