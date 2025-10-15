import React, { useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import Input from '../shared/Input';
import MyIcon from '../shared/MyIcon';
import { PickerModalCentered } from '../shared/Picker';
import { NormalText } from '../shared/Texts';

interface DropdownProps {
  label: string | React.ReactElement;
  placeholder: string;
  value: string;
  items: Array<{ 
    label: string; 
    value: string;
    icon?: any;
  }>;
  onChange: (value: string) => void;
  error?: string;
}
// Types de dépenses disponibles
export const EXPENSE_TYPES = [
  { 
    label: "Eau", 
    value: "eau",
    icon: require('../assets/icons/eau.png')
  },
  { 
    label: "Salaire", 
    value: "salaire",
    icon: require('../assets/icons/salaire.png')
  },
  { 
    label: "Électricité", 
    value: "electricite",
    icon: require('../assets/icons/electricite.png')
  },
  { 
    label: "Transport", 
    value: "transport",
    icon: require('../assets/icons/transport.png')
  },
  { 
    label: "Approvisionement", 
    value: "approvisionement",
    icon: Platform.OS === "web" ? { name: "link", type: "antdesign", color: "#666" } : require('../assets/icons/approvisionnement.png')
  },
  { 
    label: "Publicité", 
    value: "publicite",
    icon: require('../assets/icons/publicite.png')
  },
  { 
    label: "Impots et Taxes", 
    value: "impots_et_taxes",
    icon: require('../assets/icons/impots-taxes.png')
  },
  { 
    label: "Loyer", 
    value: "loyer",
    icon: require('../assets/icons/Loyer_icon.png')
  },
  { 
    label: "Autre", 
    value: "autre",
    icon: { name: "link", type: "antdesign", color: "#666" }
  },
];

// Moyens de paiement disponibles
export const PAYMENT_METHODS = [
  { 
    label: "Wave", 
    value: "WAVE",
    icon: require('../assets/icons/wave.png')
  },
  { 
    label: "Orange Money", 
    value: "ORANGE_MONEY",
    icon: require('../assets/icons/orange.png')
  },
  { 
    label: "Paypal", 
    value: "paypal",
    icon: require('../assets/icons/paypal.png')
  },
  { 
    label: "CHèque", 
    value: "chèque",
    icon: require('../assets/icons/cheque.png')
  },
  { 
    label: "Espèce", 
    value: "CASH",
    icon: require('../assets/icons/espece.png')
  },
  { 
    label: "Stripe", 
    value: "STRIPE",
    icon: require('../assets/icons/stripe.png')
  },
  { 
    label: "Move", 
    value: "moov",
    icon: require('../assets/icons/moov.png')
  },
  { 
    label: "TMoney", 
    value: "tmoney",
    icon: require('../assets/icons/tmoney.png')
  },
  { 
    label: "Paygate", 
    value: "paygate",
    icon: require('../assets/icons/paygate.png')
  },
  { 
    label: "Paytech", 
    value: "paytech",
    icon: require('../assets/icons/paytech.png')
  },
];

const InputDropdown = ({ label, placeholder, value, items, onChange, error }: DropdownProps) => {
  const [show, setShow] = useState(false);
  const selectedItem = items.find(item => item.value === value);

  return (
    <View style={styles.container}>
      {typeof label === 'string' ? (
        <NormalText style={styles.label}>{label}</NormalText>
      ) : (
        <View style={styles.label}>{label}</View>
      )}
      <TouchableOpacity onPress={() => setShow(true)}>
        <View style={styles.inputContainer}>
          <View style={styles.selectedContent}>
            {selectedItem?.icon && (
              <Image 
                source={selectedItem.icon}
                style={styles.optionIcon}
                resizeMode="contain"
              />
            )}
            <NormalText style={styles.inputText}>
              {selectedItem?.label || placeholder}
            </NormalText>
          </View>
          <MyIcon
            name={show ? "chevron-up" : "chevron-down"}
            type="feather"
            size={20}
            color="#F78F06"
          />
        </View>
      </TouchableOpacity>
      <PickerModalCentered
        visible={show}
        onHide={() => setShow(false)}
        items={items.map(i => ({
          ...i,
          image: i.icon, // Pour compatibilité PickerModalCentered
        }))}
        selectedItem={value}
        onItemChange={(val) => {
          onChange(val as string);
          setShow(false);
        }}
        placeholder={placeholder}
      />
      {error && <NormalText style={styles.error}>{error}</NormalText>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  label: {
    marginTop: 5,
    marginBottom: 5,
    fontSize: 14,
    color: '#333',
  } as TextStyle,
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 7,
    padding: 12,
    backgroundColor: 'white',
    // elevation: 2,
  } as ViewStyle,
  inputText: {
    color: '#333',
    fontSize: 14,
  } as TextStyle,
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 7,
    marginTop: 5,
    maxHeight: 300,
    // elevation: 5,
    zIndex: 1000,
  } as ViewStyle,
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,
  dropdownItemText: {
    color: '#333',
    fontSize: 14,
  } as TextStyle,
  selectedItemText: {
    color: '#012163',
    fontWeight: 'bold',
  } as TextStyle,
  error: {
    color: 'red',
    marginTop: 5,
  } as TextStyle,
  selectedContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  selectedDropdownItem: {
    backgroundColor: 'rgba(229, 137, 36, 0.07)',
  } as ViewStyle,
  checkIcon: {
    width: 20,
    height: 20,
    tintColor: '#E58924',
  },
});

export default InputDropdown;
