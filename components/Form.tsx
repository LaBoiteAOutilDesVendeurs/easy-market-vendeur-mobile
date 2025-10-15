import type { ReactNode } from "react";
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Keyboard,
  KeyboardEvent,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  TextInput,
  ViewStyle,
} from "react-native";
import * as Yup from "yup";

import { Button, useTheme } from "@rneui/themed";
import { View } from "react-native";
import ColorPicker from "react-native-wheel-color-picker";
import validateColor from "validate-color";
import { ObjectShape } from "yup/lib/object";
import { DIMENSIONS } from "../constants/constants";
import GooglePlace from "../shared/GooglePlace";
import { useImagePickerModal } from "../shared/image-picker/ImagePicker";
import CustomInput, {
  FormError,
  InputForm,
  InputFormProps,
  MyCheckbox,
  TouchableComponent,
} from "../shared/Input";
import MyIcon from "../shared/MyIcon";
import PhoneInput from "../shared/PhoneInput";
import { BoldText, NormalText } from "../shared/Texts";
import { AppColors } from "../theme/theme";
import { GooglePlaceData } from "../types";
import { FdbView } from "./Utils";
export type UserFormDataReturnValue<T> = {
  data: T;
  onChange: (fieldName: Partial<T> | keyof T, value?: string) => any;
  errors: Partial<T>;
  validate: (data: Partial<T>) => Promise<any>;
  setErrors: (errors: Partial<T>) => any;
  onSubmitForm: (cb: (data: T) => any) => void;
};

export function useFormData<T>(
  formData: T,
  cbErrors: (yup: typeof Yup) => ObjectShape = () => ({})
): UserFormDataReturnValue<T> {
  const { errors, validate, setErrors } = useFormValidation<T>({}, cbErrors);
  const [data, setData] = useState<T>(formData);
  const onDataChange = useCallback(
    (fieldName: Partial<T> | keyof T, value?: string) => {
      if (typeof fieldName === "object") {
        setData((old) => ({ ...old, ...fieldName }));
      } else if (typeof fieldName === "string") {
        let val = value;
        if (fieldName === "email") {
          val = val?.trim();
        }
        setData((old) => {
          const newData = { ...old };
          // @ts-ignore
          newData[fieldName] = val;
          return newData;
        });
      }
    },
    []
  );
  const onSubmitForm = useCallback(
    (cb: (data: T) => any) => {
      validate(data)
        .then(() => {
          cb(data);
        })
        .catch((ex) => null);
    },
    [data]
  );
  return {
    data,
    onChange: onDataChange,
    errors,
    validate,
    setErrors,
    onSubmitForm,
  };
}

export type FormValidationProps<T> = {
  errors: UserFormDataReturnValue<T>["errors"];
  validate: UserFormDataReturnValue<T>["validate"];
  setErrors: UserFormDataReturnValue<T>["setErrors"];
};

export function useFormValidation<T>(
  initalErrors: Partial<T>,
  cbRules: (yup: typeof Yup) => ObjectShape
): FormValidationProps<T> {
  const [errors, setErrors] = useState<Partial<T>>(initalErrors);
  const Schema = Yup.object().shape(cbRules(Yup));
  const validate = useCallback(
    (data: Partial<T>) =>
      new Promise((resolve, reject) => {
        setErrors({});
        Schema.validate(data, { abortEarly: false })
          .then(() => {
            resolve(data);
          })
          .catch((err: Yup.ValidationError) => {
            const newErrors: Partial<T> = {};
            for (const e of err.inner) {
              if (e.path) {
                const [error] = e.errors;
                // @ts-ignore
                newErrors[e.path] = error;
              }
            }
            setErrors(newErrors);
            reject(newErrors);
          });
      }),
    []
  );
  return { errors, validate, setErrors };
}

export function useKeyboard(): [boolean, () => any, number] {
  const [show, setShow] = useState(false);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const subs1 = Keyboard.addListener("keyboardDidShow", _keyboardDidShow);
    const subs2 = Keyboard.addListener("keyboardDidHide", _keyboardDidHide);
    // cleanup function
    return () => {
      if (subs1) {
        subs1.remove();
      }
      if (subs2) {
        subs2.remove();
      }
    };
  }, []);

  const _keyboardDidShow = (e: KeyboardEvent) => {
    setHeight(e.endCoordinates.height);
    setShow(true);
  };
  const _keyboardDidHide = () => {
    setShow(false);
  };

  const dismissKeyboard = useCallback(() => {
    Keyboard.dismiss();
  }, []);
  return [show, dismissKeyboard, height];
}

export type InputItemProps<T> = InputFormProps & {
  name: keyof T;
  values?: { label: string; value: string | boolean }[];
  phone?: boolean;
  checkbox?: boolean;
  image?: boolean;
  file?: boolean;
  or?: boolean;
  place?: boolean;
  placeholder?: string | ReactNode;
  label?: string | ReactNode;
  secureTextEntry?: boolean;
  color?: boolean;
  colors?: string[];
  onPlaceChange?: (data: GooglePlaceData) => void;
  viewStyle?: ViewStyle;
};

export function renderInputs<T = unknown>(inputs: InputItemProps<T>[]) {
  return inputs.map(
    ({
      name,
      phone,
      checkbox,
      image,
      values,
      or,
      place,
      color,
      colors,
      inputContainerStyle,
      viewStyle,
      onPlaceChange,
      ...fi
    }) => {
      if (phone) {
        // @ts-ignore - Ignorer l'erreur de type pour PhoneInput
        return (
          <FdbView key={name as string} style={viewStyle}>
            <PhoneInput phone={fi.value as string} {...fi} />
          </FdbView>
        );
      }
      if (checkbox) {
        const label = fi.label || fi.placeholder;
        return (
          <FdbView style={viewStyle} key={name as string} my={5}>
            <MyCheckbox
              checked={!!fi.value}
              value={!!fi.value}
              onChange={(value) => {
                if (fi.onChange) {
                  fi.onChange(value);
                }
              }}
              key={name as string}
              label={label}
            />
          </FdbView>
        );
      }
      if (color) {
        return (
          <FdbView key={name as string} style={viewStyle}>
            <ColorInput
              {...fi}
              colors={colors ?? []}
              inputContainerStyle={inputContainerStyle}
            />
          </FdbView>
        );
      }
      if (image) {
        return (
          <FdbView key={name as string} style={viewStyle}>
            <InputFile {...fi} inputContainerStyle={inputContainerStyle} />
          </FdbView>
        );
      }
      if (place) {
        return (
          <FdbView key={name as string} style={viewStyle}>
            <GooglePlace
              {...{ inputContainerStyle, ...fi }}
              onChange={(data) => {
                if (onPlaceChange) onPlaceChange(data);
              }}
            />
          </FdbView>
        );
      }

      if (fi.multiline) {
        return (
          <FdbView key={name as string} style={viewStyle}>
            {!!fi.label && <NormalText mb={5}>{fi.label}</NormalText>}
            <TextInput
              placeholder={fi.placeholder}
              onChangeText={fi.onChange}
              value={fi.value}
              numberOfLines={5}
              placeholderTextColor="#CACACA"
              multiline
              style={{
                borderRadius: 7,
                // borderWidth: 1,
                borderColor: "#FFF",
                fontSize: 14,
                paddingHorizontal: 20,
                paddingVertical: 10,
                backgroundColor: "#FFF",
                textAlignVertical: "top",
                maxHeight: 150,
                minHeight: 70,
              }}
            />
            {!!fi.error && <FormError error={fi.error} />}
          </FdbView>
        );
      }
      return (
        <FdbView key={name as string} style={viewStyle}>
          <InputForm inputContainerStyle={inputContainerStyle} {...fi} />
        </FdbView>
      );
    }
  );
}

function InputFile({ onChange, value, ...rest }: InputFormProps) {
  const [name, setName] = useState("");
  const { theme } = useTheme();
  const [onSelect, renderModal] = useImagePickerModal(
    (res) => {
      const asset = res.assets[0];
      setName(asset.fileName || "");
      // @ts-ignore
      onChange(asset.uri);
    },
    {
      backgroundColor: theme.colors.success,
      textStyle: { color: "#FFF", fontWeight: "bold", fontFamily: "Montserrat" },
      joinImageIcon: (
        <MyIcon name="attach-file" type="material" color="#FFF" size={32} />
      ),
      useCameraIcon: (
        <MyIcon name="camera" type="feather" color="#FFF" size={32} />
      ),
    }
  );
  if (value) {
    const parts = value.split("/");
    value = parts[parts.length - 1];
  }
  return (
    <>
      {renderModal()}
      <InputForm
        value={name || value}
        {...rest}
        onPress={() => onSelect(true)}
        rightIcon={
          <FdbView
            bg={theme.colors.primary}
            ai="center"
            jc="center"
            style={{ width: 40, height: 40, borderRadius: 40 }}
          >
            <MyIcon name="camera" type="feather" color="#FFF" />
          </FdbView>
        }
      />
    </>
  );
}

export function RegisterStepIndicator({ index }: { index: number }) {
  return <ScreenSteps step={index} steps={3} />;
}

export function ForgetPasswordStepIndicator({ index }: { index: number }) {
  return <ScreenSteps step={index} steps={2} />;
}

export function ScreenSteps({ step, steps }: { step: number; steps: number }) {
  const { theme } = useTheme();
  const [items] = useState(new Array(steps).fill(0));
  return (
    <FdbView row ai="center">
      {items.map((_, i) => (
        <FdbView
          key={i}
          style={{
            marginHorizontal: 2,
            borderRadius: 2,
            width: 20,
            height: 3,
            backgroundColor: step >= i ? theme.colors.primary : "#CCC",
          }}
        />
      ))}
    </FdbView>
  );
}

type Consing = { valid: boolean; title: string };

type Consigns = {
  title: string;
  options: Consing[];
};

export function usePasswordOptions(password?: string) {
  const [options, setOptions] = useState([
    { valid: false, title: "8 caractères minimum" },
    { valid: false, title: "une lettre en MAJUSCULE" },
    { valid: false, title: "une lettre en minuscule" },
    { valid: false, title: "un caractère spécial" },
    { valid: false, title: "un chiffre" },
  ] as Consing[]);

  useEffect(() => {
    const pwd = password?.trim?.() ?? "";
    setOptions((old) => {
      const newOptions = [...old];
      newOptions[0].valid = pwd.length >= 8;
      newOptions[2].valid = /[A-Z]+/g.test(pwd);
      newOptions[1].valid = /[a-z]+/g.test(pwd);
      newOptions[3].valid = /[!@#$%^&*()_+{}\[\]:;<>,.?~\\|]/g.test(pwd);
      newOptions[4].valid = /[0-9]+/g.test(pwd);
      return newOptions;
    });
  }, [password]);
  return options;
}

export function InputConsings({ consigns }: { consigns: Consigns }) {
  const hasInvalid = consigns.options.some((l) => !l.valid);
  const { theme } = useTheme();
  if (!hasInvalid) return null;
  return (
    <FdbView my={10}>
      <NormalText style={{ color: "#292929", fontSize: 15, marginBottom: 5 }}>
        {consigns.title}
      </NormalText>
      {consigns.options.map((option) => {
        return (
          <View
            key={option.title}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 5,
            }}
          >
            <View
              style={{
                width: 16,
                height: 16,
                borderRadius: 8,
                backgroundColor: option.valid ? theme.colors.primary : "#E0E0E0",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: option.valid ? theme.colors.primary : "#CCCCCC",
              }}
            >
              <NormalText
                style={{
                  color: option.valid ? "#FFFFFF" : "#CCCCCC",
                  fontSize: 10,
                  fontWeight: "bold",
                }}
              >
                {option.valid ? "✓" : ""}
              </NormalText>
            </View>
            <NormalText
              style={{
                color: "#292929",
                fontSize: 14,
                marginLeft: 5,
              }}
            >
              {option.title}
            </NormalText>
          </View>
        );
      })}
    </FdbView>
  );
}

export function usePasswordStrong(
  password?: string,
  title = "Votre mot de passe doit contenir :"
) {
  const options = usePasswordOptions(password);

  return {
    valid: !options.some((a) => !a.valid),
    renderMessages: () => <InputConsings consigns={{ options, title }} />,
  };
}

function getColorOrDefault(color: string | undefined): string | null {
  // Ne jamais retourner de couleur par défaut - retourner null si aucune couleur n'est définie
  return color && validateColor(color) ? color : null;
}

type ColorCategory =
  | "Basique"
  | "Rouge"
  | "Rose"
  | "Violet"
  | "Bleu"
  | "Vert"
  | "Jaune"
  | "Marron"
  | "Sarcelle"
  | "Personnaliser";

type ColorCategories = {
  [K in ColorCategory]: string[];
};

const colorCategories: ColorCategories = {
  Basique: ["#000000", "#FFFFFF", "#808080", "#C0C0C0", "#404040", "#E0E0E0"],
  Rouge: [
    "#FF0000",
    "#FF4444",
    "#FF6B6B",
    "#FA5252",
    "#F03E3E",
    "#E03131",
    "#C92A2A",
    "#982727",
    "#841C1C",
    "#7D1A1A",
    "#FF8A80",
    "#FF5252",
  ],
  Rose: [
    "#FF69B4",
    "#FFB6C1",
    "#FFC0CB",
    "#FF1493",
    "#C71585",
    "#DB7093",
    "#FF82AB",
    "#FF34B3",
    "#FF3E96",
    "#EE1289",
    "#FF007F",
  ],
  Violet: [
    "#800080",
    "#9370DB",
    "#8A2BE2",
    "#9400D3",
    "#9932CC",
    "#BA55D3",
    "#DA70D6",
    "#EE82EE",
    "#DDA0DD",
    "#D8BFD8",
    "#6345D3",
  ],
  Bleu: [
    "#0000FF",
    "#0066CC",
    "#1E90FF",
    "#00BFFF",
    "#87CEEB",
    "#4169E1",
    "#1A237E",
    "#1565C0",
    "#0288D1",
    "#03A9F4",
    "#00BCD4",
    "#5284B3",
  ],
  Vert: [
    "#008000",
    "#00FF00",
    "#98FB98",
    "#90EE90",
    "#32CD32",
    "#3CB371",
    "#2E7D32",
    "#388E3C",
    "#43A047",
    "#4CAF50",
    "#66BB6A",
    "#8fc47d",
  ],
  Jaune: [
    "#FFFF00",
    "#FFD700",
    "#FFA500",
    "#FF8C00",
    "#DAA520",
    "#F0E68C",
    "#EFD81D",
    "#FDD835",
    "#FFB300",
    "#FB8C00",
    "#F57C00",
    "#fbc432",
  ],
  Marron: [
    "#A52A2A",
    "#8B4513",
    "#D2691E",
    "#DEB887",
    "#F4A460",
    "#D2B48C",
    "#795548",
    "#6D4C41",
    "#5D4037",
    "#4E342E",
    "#3E2723",
    "#826a38",
  ],
  Sarcelle: [
    "#008080",
    "#20B2AA",
    "#48D1CC",
    "#40E0D0",
    "#00CED1",
    "#5F9EA0",
    "#009688",
    "#00897B",
    "#00796B",
    "#00695C",
    "#004D40",
  ],
  Personnaliser: [],
};

type ColorPickerModalProps = {
  onSelect: (color: string) => void;
  value: string;
  visible: boolean;
  onHide: () => void;
  colors: string[];
};

function ColorPickerModal({
  onSelect,
  value,
  visible,
  onHide,
  colors,
}: ColorPickerModalProps) {
  const [selectedColor, setSelectedColor] = useState<string | null>(
    getColorOrDefault(value)
  );
  const [selectedCategory, setSelectedCategory] =
    useState<ColorCategory>("Basique");
  // Ne valider une couleur que si l'utilisateur a fait une action explicite
  const [hasChanged, setHasChanged] = useState<boolean>(false);

  // Réinitialiser l'état d'intention à chaque ouverture
  useEffect(() => {
    if (visible) {
      setSelectedColor(getColorOrDefault(value));
      setSelectedCategory("Basique");
      setHasChanged(false);
    }
  }, [visible, value]);

  // Gérer le clic en dehors du modal pour le fermer
  const handleBackdropPress = () => {
    onHide();
  };

  // Fusionner les couleurs personnalisées avec les couleurs prédéfinies
  const allColors = useMemo<ColorCategories>(() => {
    const PersonnaliserColors = colors.filter(
      (c) => !Object.values(colorCategories).flat().includes(c)
    );
    return { ...colorCategories, Personnaliser: PersonnaliserColors };
  }, [colors]);

  // Définir la hauteur du modal selon la plateforme
  const modalHeight =
    Platform.OS === "ios"
      ? require("react-native").Dimensions.get("window").height * 0.6
      : DIMENSIONS.height * 0.6;
  const modalWidth = Platform.OS === "ios" ? "100%" : DIMENSIONS.width;

  return (
    <Modal
      onRequestClose={onHide}
      animationType="slide"
      visible={visible}
      transparent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,.4)",
          justifyContent: "flex-end",
        }}
      >
        {Platform.OS === "ios" ? (
          <SafeAreaView
            style={{
              width: modalWidth,
              alignSelf: "center",
              backgroundColor: "transparent",
            }}
          >
            <View
              style={{
                height: modalHeight,
                width: modalWidth,
                backgroundColor: "#FFF",
                borderTopLeftRadius: 15,
                borderTopRightRadius: 15,
                padding: 15,
                alignSelf: "center",
              }}
            >
              <FdbView row ai="center" jc="space-between" mb={15}>
                <BoldText semibold style={{ fontSize: 16, color: "#000" }}>
                  Choisir la couleur
                </BoldText>
                <MyIcon name="close" color="red" size={26} onPress={onHide} />
              </FdbView>
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Catégories de couleurs */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: 15 }}
                >
                  {(Object.keys(allColors) as ColorCategory[]).map(
                    (category) => (
                      <TouchableComponent
                        key={category}
                        onPress={() => setSelectedCategory(category)}
                      >
                        <View
                          style={{
                            paddingHorizontal: 15,
                            paddingVertical: 8,
                            marginRight: 10,
                            borderRadius: 20,
                            backgroundColor:
                              selectedCategory === category
                                ? "#000"
                                : "#f0f0f0",
                          }}
                        >
                          <NormalText
                            style={{
                              color:
                                selectedCategory === category ? "#fff" : "#000",
                              textTransform: "capitalize",
                            }}
                          >
                            {category}
                          </NormalText>
                        </View>
                      </TouchableComponent>
                    )
                  )}
                </ScrollView>
                {/* Section du color picker personnalisé */}
                {selectedCategory === "Personnaliser" && (
                  <FdbView mb={15}>
                    <ColorPicker
                      color={selectedColor || "#000000"}
                      onColorChange={(color) => setSelectedColor(color)}
                      thumbSize={40}
                      sliderSize={40}
                      noSnap={true}
                      row={false}
                    />
                    <Button
                      onPress={() => {
                        if (selectedColor) {
                          setHasChanged(true);
                          onSelect(selectedColor);
                        }
                        onHide();
                      }}
                      title="Utiliser cette couleur"
                      containerStyle={{ marginTop: 10 }}
                    />
                  </FdbView>
                )}
                {/* Grille de couleurs */}
                {selectedCategory !== "Personnaliser" && (
                  <FdbView row ai="center" style={{ flexWrap: "wrap" }}>
                    {allColors[selectedCategory].map(
                      (c: string, index: number) => (
                        <TouchableComponent
                          key={index}
                          onPress={() => {
                            setSelectedColor(c);
                            setHasChanged(true);
                            onSelect(c);
                            onHide();
                          }}
                        >
                          <FdbView
                            mr={10}
                            mb={10}
                            style={{
                              width: 45,
                              height: 45,
                              borderRadius: 23,
                              backgroundColor: c,
                              borderWidth: selectedColor === c ? 3 : 1,
                              borderColor:
                                selectedColor === c ? "#000" : "#e0e0e0",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            {selectedColor === c && (
                              <MyIcon
                                name="check"
                                color={isLightColor(c) ? "#000" : "#fff"}
                                size={20}
                              />
                            )}
                          </FdbView>
                        </TouchableComponent>
                      )
                    )}
                  </FdbView>
                )}
              </ScrollView>
              {selectedCategory !== "Personnaliser" && (
              <FdbView mt="auto" mb={15}>
                <FdbView
                  mb={10}
                  style={{
                    height: 40,
                    borderRadius: 8,
                    backgroundColor: selectedColor || "#FFF",
                    borderWidth: 1,
                    borderColor: "#e0e0e0",
                  }}
                />
                <Button
                  onPress={() => {
                    // Ne rien valider si l'utilisateur n'a pas choisi explicitement
                    if (hasChanged && selectedColor) {
                      onSelect(selectedColor);
                    }
                    onHide();
                  }}
                  title="CONFIRMER"
                />
              </FdbView>
              )}
            </View>
          </SafeAreaView>
        ) : (
          <View
            style={{
              height: modalHeight,
              width: modalWidth,
              backgroundColor: "#FFF",
              borderTopLeftRadius: 15,
              borderTopRightRadius: 15,
              padding: 15,
            }}
          >
            <FdbView row ai="center" jc="space-between" mb={15}>
              <BoldText semibold style={{ fontSize: 16, color: "#000" }}>
                Choisir la couleur
              </BoldText>
              <MyIcon name="close" color="red" size={26} onPress={onHide} />
            </FdbView>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Catégories de couleurs */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 15 }}
              >
                {(Object.keys(allColors) as ColorCategory[]).map((category) => (
                  <TouchableComponent
                    key={category}
                    onPress={() => setSelectedCategory(category)}
                  >
                    <View
                      style={{
                        paddingHorizontal: 15,
                        paddingVertical: 8,
                        marginRight: 10,
                        borderRadius: 20,
                        backgroundColor:
                          selectedCategory === category ? "#000" : "#f0f0f0",
                      }}
                    >
                      <NormalText
                        style={{
                          color:
                            selectedCategory === category ? "#fff" : "#000",
                          textTransform: "capitalize",
                        }}
                      >
                        {category}
                      </NormalText>
                    </View>
                  </TouchableComponent>
                ))}
              </ScrollView>
              {/* Section du color picker personnalisé */}
              {selectedCategory === "Personnaliser" && (
                <FdbView mb={15}>
                  <ColorPicker
                    color={selectedColor || "#000000"}
                    onColorChange={(color) => setSelectedColor(color)}
                    thumbSize={40}
                    sliderSize={40}
                    noSnap={true}
                    row={false}
                  />
                  <Button
                    onPress={() => {
                      if (selectedColor) {
                        onSelect(selectedColor);
                      }
                      onHide();
                    }}
                    title="Utiliser cette couleur"
                    containerStyle={{ marginTop: 10 }}
                  />
                </FdbView>
              )}
              {/* Grille de couleurs */}
              {selectedCategory !== "Personnaliser" && (
                <FdbView row ai="center" style={{ flexWrap: "wrap" }}>
                  {allColors[selectedCategory].map(
                    (c: string, index: number) => (
                      <TouchableComponent
                        key={index}
                        onPress={() => {
                          setSelectedColor(c);
                          onSelect(c);
                          onHide();
                        }}
                      >
                        <FdbView
                          mr={10}
                          mb={10}
                          style={{
                            width: 45,
                            height: 45,
                            borderRadius: 23,
                            backgroundColor: c,
                            borderWidth: selectedColor === c ? 3 : 1,
                            borderColor:
                              selectedColor === c ? "#000" : "#e0e0e0",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          {selectedColor === c && (
                            <MyIcon
                              name="check"
                              color={isLightColor(c) ? "#000" : "#fff"}
                              size={20}
                            />
                          )}
                        </FdbView>
                      </TouchableComponent>
                    )
                  )}
                </FdbView>
              )}
            </ScrollView>
            {selectedCategory !== "Personnaliser" && (
            <FdbView mt="auto" mb={15}>
              <FdbView
                mb={10}
                style={{
                  height: 40,
                  borderRadius: 8,
                  backgroundColor: selectedColor || "#FFF",
                  borderWidth: 1,
                  borderColor: "#e0e0e0",
                }}
              />
              <Button
                onPress={() => {
                  if (hasChanged && selectedColor) {
                    onSelect(selectedColor);
                  }
                  onHide();
                }}
                title="CONFIRMER"
              />
            </FdbView>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
}

// Fonction utilitaire pour déterminer si une couleur est claire
function isLightColor(color: string): boolean {
  const hex = color.replace("#", "");
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 155;
}

export function ColorInput({
  onChange,
  value,
  placeholder,
  label,
  colors,
  ...rest
}: InputFormProps & { colors: string[] }) {
  const [visible, setVisible] = useState(false);
  
  // Fonction pour supprimer la couleur sélectionnée
  const handleRemoveColor = () => {
    if (onChange) {
      onChange("");
    }
  };

  return (
    <>
      <ColorPickerModal
        visible={visible}
        onHide={() => setVisible(false)}
        // @ts-ignore
        onSelect={onChange}
        colors={colors}
        value={value ?? ""}
      />

      <View style={{ marginVertical: 5 }}>
        {!!label && <NormalText mt={5}>{label}</NormalText>}
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ flex: 1 }}>
            <TouchableComponent
        onPress={() => {
          setVisible(true);
        }}
            >
              <CustomInput
                value={value || ""}
                placeholder={placeholder}
                placeholderTextColor="#A9A9A9"
                inputStyle={{ fontSize: 14, fontWeight: "500", fontFamily: "Montserrat" }}
                onChange={onChange}
                editable={false}
                focusable={false}
                disabled
                inputContainerStyle={[
                  {
                    borderRadius: 7,
                    borderWidth: 1,
                    borderColor: "rgba(0, 0, 0, 0.22)",
                    minHeight: 50,
                    maxHeight: 50,
                    // paddingHorizontal: 20,
                    backgroundColor: "#FFF",
                  },
                  rest.inputContainerStyle,
                ]}
        leftIcon={
          value ? (
            <View
              style={{
                width: 70,
                height: 20,
                backgroundColor: value,
                        borderRadius: 4,
                        borderWidth: 1,
                        borderColor: "#e0e0e0",
                        shadowColor: "#000",
                        shadowOffset: {
                          width: 0,
                          height: 1,
                        },
                        shadowOpacity: 0.22,
                        shadowRadius: 2.22,
                        elevation: 3,
              }}
            />
          ) : undefined
        }
                rightIcon={{
                  name: "keyboard-arrow-down",
                  type: "metrial",
                  size: 24,
                  color: "#000",
                }}
              />
            </TouchableComponent>
          </View>
          
          {/* Bouton de suppression de couleur */}
          {value && (
            <TouchableComponent
              onPress={handleRemoveColor}
              style={{
                // marginLeft: 10,
                // padding: 5,
              }}
            >
              <View
                style={{
                  width: 25,
                  height: 25,
                  borderRadius: 15,
                  backgroundColor: "#FF0000",
                  justifyContent: "center",
                  alignItems: "center",
                  shadowColor: "#000",
                  shadowOffset: {
                    width: 0,
                    height: 2,
                  },
                  shadowOpacity: 0.25,
                  shadowRadius: 3.84,
                  elevation: 5,
                }}
              >
                <MyIcon
                  name="close"
                  type="antdesign"
                  size={12}
                  color="#FFFFFF"
                />
              </View>
            </TouchableComponent>
          )}
        </View>
      </View>
    </>
  );
}
