import { Avatar, useTheme } from "@rneui/themed";
import React from "react";
import { ImageSourcePropType, View } from "react-native";
import { useImagePickerModal } from "../shared/image-picker/ImagePicker";
import MyIcon from "./MyIcon";

type AvatarViewProps = {
  size?: number;
  uri?: string;
  onPress?: () => any;
  source?: ImageSourcePropType;
  bgColor?: string;
  name?: string;
  online?: boolean;
  rounded?: boolean;
};
export function AvatarView({
  size = 50,
  uri,
  onPress,
  source: sourceUri,
  bgColor,
  name,
  rounded = true,
  online,
}: AvatarViewProps) {
  const Container = ({ children }: { children?: any }) => {
    return (
      <View style={{ width: size, height: size }}>
        {children}
        {online && (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 8,
              backgroundColor: theme.colors.success,
              position: "absolute",
              bottom: size * 0.15 - 4,
              right: size * 0.15 - 4,
              zIndex: 100,
              elevation: 100,
            }}
          ></View>
        )}
      </View>
    );
  };
  const { theme } = useTheme();
  let source = sourceUri;
  if (!source) {
    if (uri) {
      source = { uri };
    }
  }
  const isImage =
    source && (typeof source === "number" || ("uri" in source && source.uri));
  if (isImage) {
    return (
      <Container>
        <Avatar size={size} rounded source={source} />
      </Container>
    );
  }
  let title = "MD";

  if (name) {
    const parts = name.split(" ");
    title = `${parts[0][0]}${parts[1]?.[0] ?? ""}`;
  }

  return (
    <Container>
      <Avatar
        size={size}
        rounded={rounded}
        onPress={onPress}
        title={title}
        containerStyle={{ backgroundColor: bgColor || theme.colors.primary }}
      />
    </Container>
  );
}

type AvatarInputProps = {
  size?: number;
  value?: string;
  onChange: (uri: string) => any;
  disabled?: boolean;
};
export function AvatarInput({ value, onChange, size = 80, disabled = false }: AvatarInputProps) {
  const { theme } = useTheme();
  const [onPick, renderModal] = useImagePickerModal(
    (res) => {
      // @ts-ignore
      onChange(res.assets[0].uri);
    },
    {
      backgroundColor: theme.colors.primary,
      textStyle: { color: "#FFF", fontWeight: "bold", fontFamily: "Montserrat" },
      joinImageIcon: (
        <MyIcon name="attach-file" type="material" color="#FFF" size={32} />
      ),
      useCameraIcon: (
        <MyIcon name="camera" type="feather" color="#FFF" size={32} />
      ),
    }
  );
  const source = value ? { uri: value } : undefined;

  const isImage =
    source && (typeof source === "number" || ("uri" in source && source.uri));
  const iconSize = size * 0.4;
  return (
    // @ts-ignore
    <View
      style={{
        alignSelf: "center",
        borderWidth: 3,
        borderRadius: size,
        borderColor: "#FFF",
        width: size,
        height: size,
      }}
    >
      {renderModal()}
      <Avatar
        source={isImage ? source : undefined}
        // rounded
        size={size}
        containerStyle={{
          backgroundColor: theme.colors.primary,
        }}
        rounded
        icon={
          isImage
            ? undefined
            : {
                name: "person",
                type: "material",
                color: "#FFF",
                size: size * 0.6,
              }
        }
      />
      {!disabled && (
        <View
          style={{
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize,
            backgroundColor: "#000",
            position: "absolute",
            bottom: iconSize / 2,
            right: -iconSize / 2,
            zIndex: 100,
            elevation: 100,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MyIcon
            size={iconSize * 0.6}
            name="camera"
            onPress={() => onPick(true)}
            type="feather"
            color="#FFF"
          />
        </View>
      )}
    </View>
  );
}
