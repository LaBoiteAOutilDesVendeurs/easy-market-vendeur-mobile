import React from "react";
import { Text, TextProps, TextStyle } from "react-native";
import RenderHtml from "react-native-render-html";
import { FdbProps, getStyles } from "../components/Utils";
type Props = Omit<TextProps, "style"> & {
  light?: boolean;
  semibold?: boolean;
  style?: TextStyle;
} & FdbProps;

export function NormalText({ style, ...props }: Props) {
  const { style: newStyles, otherProps } = getStyles(style, props);
  return (
    <Text
      {...otherProps}
      style={[
        {
          fontFamily: props.light ? "Montserrat-Light" : "Montserrat",
          opacity: props.light ? 0.7 : 1,
        },
        newStyles,
      ]}
    />
  );
}

export function BoldText(props: Props) {
  return (
    <NormalText
      {...props}
      style={{
        // Use explicit Montserrat weight variants to avoid italic fallback on web
        fontFamily: props.semibold ? "Montserrat-SemiBold" : "Montserrat-Bold",
        ...props.style,
      }}
    />
  );
}

type HtmlTextProps = {
  html: string;
  width: number;
};
export function HtmlText({ width, html }: HtmlTextProps) {
  return (
    <RenderHtml contentWidth={width} source={{ html: html ?? "<p></p>" }} />
  );
}

BoldText.defaultProps = {
  semibold: false,
};
NormalText.defaultProps = {
  light: false,
};
