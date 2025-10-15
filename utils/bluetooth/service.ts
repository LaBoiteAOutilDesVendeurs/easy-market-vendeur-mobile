import { Platform } from "react-native";
import type { BleManager as TBleManager } from "react-native-ble-plx";

let _manager: TBleManager | null = null;
let _supported = false;

if (Platform.OS === "android" || Platform.OS === "ios") {
  try {
    // require dynamique pour éviter l’évaluation si le module est absent
    const RNBlePlx = require("react-native-ble-plx");
    const BleManagerClass = RNBlePlx?.BleManager;
    if (BleManagerClass) {
      _manager = new BleManagerClass();
      _supported = true;
    } else {
      _manager = null;
      _supported = false;
    }
  } catch (e) {
    // Module non lié (Expo Go / build sans lib native)
    _manager = null;
    _supported = false;
  }
}

export const manager = _manager;
export const BLE_SUPPORTED = _supported;
