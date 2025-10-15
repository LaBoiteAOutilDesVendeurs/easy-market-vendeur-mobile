import CountryPicker from "@volkenomakers/react-native-country-picker";
import React from "react";
import { View } from "react-native";
import { COLORS } from "../constants/constants";

import { Country } from "@volkenomakers/react-native-country-picker/dist/lib/types";

export default function CountryPicker2({
  country,
  onSelect,
}: {
  country?: Country;
  onSelect: (c: Country) => any;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "stretch" }}>
      <View
        style={{
          maxWidth: 50,
          overflow: "hidden",
        }}
      >
        <CountryPicker
          countryCode={country?.countryCode ?? "sn"}
          subRegion=""
          favoriteCountries={["sn", "ml", "tg", "bf", "gm", "bj"]}
          showCallingCodes
          showRightIcon={false}
          textInputStyle={{ backgroundColor: "#EEE" }}
          lang="fra"
          textInputContainerStyle={{ backgroundColor: "transparent" }}
          onSelect={(country) => {
            onSelect(country);
          }}
        />
      </View>
      <View
        style={{ width: 1, backgroundColor: COLORS.grey, marginLeft: 15 }}
      ></View>
    </View>
  );
}
