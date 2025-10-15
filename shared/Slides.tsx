import { Image } from "@rneui/themed";
import React, { useRef, useState } from "react";
import { FlatList, Platform } from "react-native";
import { FdbView } from "../components/Utils";
import { DIMENSIONS } from "../constants/constants";
import { AppColors } from "../theme/theme";
import { isTablet } from "../utils/hooks";
import { FdbFlatList } from "./FdbFLatlist";
const ITEM_W = isTablet() ? DIMENSIONS.width / 2.5 - 20 : DIMENSIONS.width - 20;
export function Slides({
  images,
  padding,
}: {
  images: (string | number)[];
  padding?: number;
}) {
  const I_H = DIMENSIONS.height * (isTablet() ? 0.65 : 0.4);
  const ref = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);

  const isWeb = Platform.OS === "web";

  return (
    <FdbView
      style={{
        overflow: "hidden",
        paddingHorizontal: isTablet() ? 10 : 0,
      }}
    >
      <FdbFlatList
        data={images}
        bounces={false}
        ref={ref}
        horizontal
        onScroll={(e) => {
          if (isWeb) {
            setIndex(Math.ceil(e.nativeEvent.contentOffset.x) / ITEM_W);
          }
        }}
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_W}
        onMomentumScrollEnd={(e) => {
          setIndex(Math.ceil(e.nativeEvent.contentOffset.x) / ITEM_W);
        }}
        pagingEnabled
        decelerationRate="fast"
        keyExtractor={(i, index) => String(index)}
        renderItem={({ item, index }) => {
          let source = item;
          if (typeof source === "string") source = { uri: source };

          return (
            <FdbView
              style={{
                width: ITEM_W,
                overflow: "hidden",
                height: I_H,
                borderRadius: 10,
              }}
            >
              <Image
                source={source}
                resizeMode="cover"
                style={{ width: "100%", height: I_H }}
              />
            </FdbView>
          );
        }}
      />
      {images.length > 1 && (
        <FdbView
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 20,
            zIndex: 1000,
            elevation: 1000,
          }}
        >
          <FdbView
            style={{
              flexDirection: "row",
              position: "absolute",
              bottom: 15,
              left: 0,
              right: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {images.map((_, i) => (
              <FdbView
                key={i}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  marginRight: 8,
                  opacity: i === index ? 1 : 0.5,
                  backgroundColor: AppColors.primary,
                }}
              />
            ))}
          </FdbView>
        </FdbView>
      )}
    </FdbView>
  );
}
