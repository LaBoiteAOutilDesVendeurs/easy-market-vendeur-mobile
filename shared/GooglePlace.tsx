import { Button } from "@rneui/themed";
import React, { useEffect, useRef, useState } from "react";
import { Modal, TextInput } from "react-native";
import {
  GooglePlacesAutocomplete,
  Place,
} from "react-native-google-places-autocomplete";
import { SafeAreaView } from "react-native-safe-area-context";
import { FdbView } from "../components/Utils";
import { GooglePlaceData } from "../types";
import { useChangeStatusBar } from "../utils/appearance";
import {
  getCurrentCityFromAdress,
  getCurrentCountryFromAdress,
  getCurrentRegionFromAdress,
} from "../utils/location";
import Input, { InputComponentProps, InputForm, InputFormProps } from "./Input";

type GoogleProps = {
  value: string;
  showCurrentPosition?: boolean;
  onChange: (data: GooglePlaceData | null) => void;
};
const Google = ({ value, onChange, showCurrentPosition }: GoogleProps) => {
  const [places] = useState<Place[]>([]);
  const [serach, setSearch] = useState(value);
  useChangeStatusBar("bg");
  const ref = useRef<TextInput>(null);
  useEffect(() => {
    if (ref?.current) {
      ref.current.focus();
    }
  }, [ref?.current]);

  return (
    <FdbView
      bg={"#EAECF0"}
      style={{
        flex: 1,
        paddingTop: 10,
      }}
    >
      <GooglePlacesAutocomplete
        suppressDefaultStyles
        keyboardShouldPersistTaps="always"
        query={{
          key: "AIzaSyDO5Ffu3pFMv-aqH3En3q_SF5bv_O35pWg",
          language: "fr",
          // components: "country:sn",
        }}
        fetchDetails={true}
        predefinedPlaces={showCurrentPosition ? places : []}
        renderLeftButton={() => <FdbView style={{ width: 0, height: 0 }} />}
        renderRightButton={() => <FdbView style={{ width: 0, height: 0 }} />}
        listViewDisplayed={false}
        onPress={(data, details) => {
          onChange({
            address: data.description,
            latitude: details?.geometry.location?.lat.toString() ?? "0",
            longitude: details?.geometry.location?.lng.toString() ?? "0",
            ville: getCurrentCityFromAdress(details ? [details] : []) || "",
            region: getCurrentRegionFromAdress(details ? [details] : []) || "",
            country:
              getCurrentCountryFromAdress(details ? [details] : []) || "",
          });
        }}
        placeholder="Rechercher une adresse..."
        enablePoweredByContainer={false}
        textInputProps={{
          autoFocus: false,
          InputComp: InputComp,
          textChanged: (value: string) => {
            setSearch(value);
          },

          onDone: (data: GooglePlaceData) => {
            onChange(data);
          },
          ref: ref,
          value: serach,
          onHide: () => onChange(null),
          showCurrentPosition,
          clearButtonMode: "never",
          autoCompleteType: "off",
          autoCorrect: false,
          autoCapitalize: "none",
          keyboardType: "web-search",
        }}
        onFail={(error) => console.error(error)}
        styles={{
          container: {
            flex: 1,
            paddingHorizontal: 15,
          },
          row: {
            paddingVertical: 10,
            paddingHorizontal: 15,
            marginVertical: 5,
            backgroundColor: "#FFF",
            borderRadius: 5,
          },
          textInputContainer: {
            backgroundColor: "rgba(0,0,0,0)",
            borderTopWidth: 0,
            borderBottomWidth: 0,
            marginTop: 20,
            marginBottom: 10,
          },
        }}
      />

      <Button
        containerStyle={{ margin: 10 }}
        color="error"
        onPress={() => {
          onChange(null);
        }}
      >
        {"ANNULER"}
      </Button>
    </FdbView>
  );
};
type InputCompProps = {
  onHide: () => void;
  textChanged: (value: string) => void;
  showCurrentPosition?: boolean;
  onDone: (value: GooglePlaceData) => void;
} & InputComponentProps;
const InputComp = React.forwardRef(
  (p: InputCompProps, ref: React.Ref<TextInput>) => {
    const {
      onHide,
      textChanged,
      onDone,
      showCurrentPosition,
      onChangeText,
      value,
      ...rest
    } = p;

    return (
      <Input
        {...rest}
        ref={ref}
        onChangeText={(val: string) => {
          // @ts-ignore
          onChangeText(val);
          textChanged(val);
        }}
        value={value}
        inputContainerStyle={[
          {
            borderRadius: 10,
            borderWidth: 0,
            borderColor: "transparent",
            minHeight: 57,
            maxHeight: 57,
          },
        ]}
        editableBackgoundColor="#FFF"
      />
    );
  }
);

type GooglePlaceModalProps = {
  visible: boolean;
  value: string;
  onChange: (data: GooglePlaceData | null) => void;
  showCurrentPosition?: boolean;
  onHide: () => void;
};

export function GooglePlaceModal({
  visible,
  value,
  onChange,
  onHide,
  showCurrentPosition,
}: GooglePlaceModalProps) {
  return (
    <Modal visible={visible} onRequestClose={onHide}>
      <SafeAreaView style={{ flex: 1 }}>
        {visible && (
          <Google
            value={value}
            showCurrentPosition={showCurrentPosition}
            onChange={(val: GooglePlaceData | null) => {
              if (val) {
                onChange(val);
              } else {
                onHide();
              }
            }}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

type GooglePlaceProps = {
  onChange: (value: GooglePlaceData) => void;
  showCurrentPosition?: boolean;
} & Omit<InputFormProps, "onChange">;
export default ({
  value,
  onChange,
  showCurrentPosition,
  ...props
}: GooglePlaceProps) => {
  // const [visible, setVisible] = React.useState(false)
  return (
    <FdbView>
      {/* <GooglePlaceModal
        visible={visible}
        showCurrentPosition={showCurrentPosition}
        onChange={(value) => {
          if (value) {
            onChange(value)
          }
          setVisible(false)
        }}
        value={value ?? ""}
        onHide={() => setVisible(false)}
      /> */}
      <InputForm
        // onPress={() => {
        //   setVisible(true)
        // }}
        {...props}
        input
        value={value}
        onChange={(value) => {
          onChange({
            address: value,
            country: "Sénégal",
            latitude: "0",
            longitude: "0",
            region: "Dakar",
            ville: "Dakar",
          });
        }}
      />
    </FdbView>
  );
};
