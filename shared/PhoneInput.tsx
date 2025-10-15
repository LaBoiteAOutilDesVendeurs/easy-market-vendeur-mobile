import { PhoneNumberUtil } from "google-libphonenumber";
import React from "react";
import * as Yup from "yup";

import { Country } from "@volkenomakers/react-native-country-picker/dist/lib/types";
import CountryPicker2 from "./CountryPicker";
import { InputForm, InputFormProps } from "./Input";

const phoneUtil = PhoneNumberUtil.getInstance();

export function validatePhone(yup: typeof Yup) {
  return yup
    .string()
    .test("passwords-match", "Numéro téléphone invalide", validateNumber);
}

export function validateNumber(phone?: string) {
  if (!phone) return true;
  try {
    const number = phoneUtil.parse(phone, "SN");
    if (phoneUtil.isPossibleNumber(number) && phoneUtil.isValidNumber(number)) {
      return true;
    }
  } catch (ex) {
    console.log("error phone", ex);
  }
  return false;
}
type CountryCode = Country["countryCode"];

type PhoneInputProps = Omit<InputFormProps, "value"> & {
  phone: string;
  label?: string;
  placeholder?: string;
};
function PhoneInput({
  phone,
  onChange,
  label,
  placeholder,
  inputContainerStyle,
  ...options
}: PhoneInputProps) {
  const [localPhone, setLocalPhone] = React.useState("");
  const [country, setCountry] = React.useState<Country>({
    countryCode: "sn",
    callingCode: ["221"],
    currency: ["XOF"],
    flag: "",
    name: "Senegal",
    region: "Africa",
    subregion: "Western Africa",
  });
  React.useEffect(() => {
    if (phone) {
      try {
        const number = phoneUtil.parse(phone, "SN");
        if (phoneUtil.isPossibleNumber(number)) {
          setCountry({
            countryCode: (phoneUtil.getRegionCodeForNumber(number) ??
              "sn") as CountryCode,
            callingCode: [number.getCountryCode()?.toString() || "221"],
            currency: ["XOF"],
            flag: "",
            name: "Senegal",
            region: "Africa",
            subregion: "Eastern Africa",
          });
          setLocalPhone(String(number.getNationalNumberOrDefault()));
        }
      } catch (ex) {}
    }
  }, [phone]);

  return (
    <InputForm
      {...options}
      inputContainerStyle={[inputContainerStyle, { paddingHorizontal: 0 }]}
      placeholder={placeholder || "Numéro téléphone"}
      label={label}
      value={localPhone}
      keyboardType="phone-pad"
      leftIcon={
        <CountryPicker2
          country={country}
          onSelect={(c: Country) => {
            if (c.countryCode !== country.countryCode) {
              setCountry(c);
              setLocalPhone("");
              const phone = `+${c.callingCode[0]}`;
              if (onChange) {
                onChange(phone);
              }
            }
          }}
        />
      }
      input
      onChange={(value) => {
        setLocalPhone(value);
        const phone = `+${country.callingCode[0]}${value.split(" ").join("")}`;
        if (onChange) {
          onChange(phone);
        }
      }}
    />
  );
}

export default PhoneInput;
