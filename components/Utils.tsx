import { Button, ButtonProps, useTheme } from "@rneui/themed";
import React, { ReactNode, useCallback, useState } from "react";
import {
  ScrollView,
  ScrollViewProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DIMENSIONS } from "../constants/constants";
import { useUser } from "../redux/root";
import { AppColors } from "../theme/theme";
import { Order } from "../types";
import { useFormatAmount } from "../utils/formatter";
// import { getClient } from "../utils/hooks";
export function getClient(order: Order) {
  if (!order.user?.id) {
    return {
      nom: order.nom_client,
      prenom: order.prenom_client,
      email: order.email_client,
      telephone: order.telphone_client || order.telephone,
      adresse: order.adresse || "",
    };
  }
  return order.user;
}
export type FdbProps = Partial<{
  mt: number | "auto";
  mb: number | "auto";
  my: number | "auto";
  mx: number | "auto";
  ml: number | "auto";
  mr: number | "auto";
  px: number | "auto";
  py: number | "auto";
  pb: number | "auto";
  pt: number | "auto";
  pl: number | "auto";
  pr: number | "auto";
  ai: ViewStyle["alignItems"];
  jc: ViewStyle["justifyContent"];
  bg: string;
  row: boolean;
  flex: boolean | number;
  fz: number;
  color?: keyof typeof AppColors;
  ta: TextStyle["textAlign"];
}>;
const supports: (keyof FdbProps)[] = [
  "fz",
  "ai",
  "bg",
  "flex",
  "jc",
  "mb",
  "ml",
  "mr",
  "mt",
  "mx",
  "my",
  "pb",
  "pl",
  "pr",
  "pt",
  "row",
  "py",
  "px",
  "ta",
];
export type FdbViewProps = Partial<{
  style: ViewStyle;
  children: ReactNode | ReactNode[];
  testID?: string;
  onPress?: any;
}> &
  FdbProps;

export function FdbView({ onPress, style, ...rest }: FdbViewProps) {
  const { style: newStyles, otherProps } = getStyles(style, rest);
  return <View style={newStyles} {...otherProps} />;
}

type HeightScrollViewProps = Partial<{
  children: ReactNode | ReactNode[];
  testID?: string;
  headerSize?: number | boolean;
}> &
  ScrollViewProps;

export function HeightScrollView({
  headerSize,
  ...props
}: HeightScrollViewProps) {
  const { top, bottom } = useSafeAreaInsets();
  const size = typeof headerSize === "boolean" ? 45 : headerSize;
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      bounces={false}
      {...props}
      contentContainerStyle={[
        {
          minHeight: DIMENSIONS.height - (bottom + top) - (size ?? 0),
        },
        props.contentContainerStyle,
      ]}
    />
  );
}

export function getStyles(
  styles: any,
  { bg, flex, row, fz, color, ta, ...rest }: FdbProps
) {
  const newProps: any = {};
  const newStyles: any = {
    backgroundColor: bg,
    flex: flex === true ? 1 : flex,
    flexDirection: row ? "row" : "column",
    fontSize: fz,
    textAlign: ta,
    color: color ? AppColors[color] : undefined,
    ...styles,
  };
  for (const prop of Object.keys(rest)) {
    // @ts-ignore
    if (supports.includes(prop)) {
      // @ts-ignore
      newStyles[getProp(prop)] = rest[prop];
    } else {
      // @ts-ignore
      newProps[prop] = rest[prop];
    }
  }
  return { style: newStyles, otherProps: newProps };
}

function getProp(prop: string) {
  const [letter1, letter2] = prop.split("");
  const obj = {
    m: "margin",
    p: "padding",
    t: "Top",
    l: "Left",
    y: "Vertical",
    x: "Horizontal",
    b: "Bottom",
    r: "Right",
    i: "Items",
    j: "justify",
    a: "align",
    c: "Content",
    bg: "Color",
  };
  //   @ts-ignore
  return `${obj[letter1]}${obj[letter2]}` as keyof ViewStyle;
}

type OutlineButtonProps = {
  borderColor?: string;
  titleColor?: string;
} & ButtonProps;
export function OutlineButton({
  borderColor,
  titleColor,
  containerStyle,
  ...props
}: OutlineButtonProps) {
  const { theme } = useTheme();
  if (!borderColor) borderColor = theme.colors.primary;
  if (!titleColor) titleColor = theme.colors.primary;
  return (
    <Button
      {...props}
      buttonStyle={[
        {
          backgroundColor: "transparent",
          borderWidth: 1,
          borderColor,
          paddingHorizontal: 20,
        },
        props.buttonStyle,
      ]}
      containerStyle={[containerStyle, { overflow: "visible" }]}
      titleStyle={[{ color: titleColor }, props.titleStyle]}
    />
  );
}

export function useBool(dv = false): [boolean, () => any] {
  const [bool, setBool] = useState(dv);
  const onSwitch = useCallback(() => setBool((old) => !old), []);
  return [bool, onSwitch];
}

export const usePrintInvoice = () => {
  const user = useUser();
  const formatAmount = useFormatAmount();
  function getText(item: Order) {
    const formatted = formatAmount(item.montant_total)
      .split("")
      .map((i) => {
        if (i.match(/[\s]/)) {
          return " ";
        }
        return i;
      })
      .join("");

    const client = getClient(item);
    const html = `
${" "}
${user?.nom_de_la_boutique} - ${user?.prenom} ${user?.nom}
${" "}
CMD #${item.code_commande}
${" "}
Prenom & Nom: ${client.prenom} ${client.nom}
${" "}
Telephone: ${(client.telephone || item.telephone) ?? "-"}
${" "}
Montant Total: ${formatted}
${" "}
${" "}
${" "}
  `;
    return removeAccents(html);
  }
  return getText;
};

function removeAccents(str: string) {
  const chars = [
    "é",
    "É",
    "à",
    "è",
    "ù",
    "À",
    "È",
    "Ù",
    "â",
    "ê",
    "î",
    "ô",
    "û",
    "Â",
    "Ê",
    "Î",
    "Ô",
    "Û",
    "ë",
    "ï",
    "ü",
    "ÿ",
    "Ë",
    "Ï",
    "Ü",
    "Ÿ",
    "ç",
    "Ç",
  ];
  const replace = [
    "e",
    "E",
    "a",
    "e",
    "u",
    "A",
    "E",
    "u",
    "a",
    "e",
    "i",
    "o",
    "u",
    "A",
    "E",
    "I",
    "O",
    "U",
    "e",
    "i",
    "u",
    "y",
    "E",
    "I",
    "U",
    "y",
    "c",
    "C",
  ];

  const strings: string[] = [];
  const splited = str.split("");
  for (const s of splited) {
    const index = chars.indexOf(s);
    if (index === -1) {
      strings.push(s);
    } else {
      strings.push(replace[index]);
    }
  }
  return strings.join("");
}
