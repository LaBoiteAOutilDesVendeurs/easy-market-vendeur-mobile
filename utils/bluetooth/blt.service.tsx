import base64 from "base-64";
import React, { useEffect, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";
import { Device, State } from "react-native-ble-plx";
import { openSettings } from "../permisions";
import { getItem, setItem } from "../userStorage";
import { manager, BLE_SUPPORTED } from "./service";

/**
 * Demande de permissions Bluetooth (Android) / noop (iOS)
 */
export const requestBluetoothPermission = async () => {
  if (Platform.OS === "ios") {
    return true;
  }
  if (
    Platform.OS === "android" &&
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
  ) {
    const apiLevel = parseInt(Platform.Version.toString(), 10);

    if (apiLevel < 31) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    if (
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN &&
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT
    ) {
      const result = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);

      return (
        result["android.permission.BLUETOOTH_CONNECT"] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        result["android.permission.BLUETOOTH_SCAN"] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        result["android.permission.ACCESS_FINE_LOCATION"] ===
          PermissionsAndroid.RESULTS.GRANTED
      );
    }
  }

  openSettings("Permission bluetooth non accordée");
  return false;
};

type UseBluetoothReturn = {
  supported: boolean;
  on: boolean;
  connected: boolean;
  granted: boolean | undefined;
  device: Device | undefined;
  printed: boolean;
  devices: Device[] | undefined;
  connectToDevice: (deviceId: string) => Promise<void> | void;
};

/**
 * Hook Bluetooth sécurisé :
 * - Ne crash pas si le module natif est indisponible (Expo Go / Web / non-lié)
 * - Retourne une API neutre quand non supporté
 */
export function useBluetooth(text: string): UseBluetoothReturn {
  const [printed, setPrinted] = useState(false);
  const [device, setDevice] = useState<Device>();
  const [devices, setDevices] = useState<Device[]>();
  const [on, setOn] = useState(false);
  const [granted, setGranted] = useState<boolean>();

  // 🔒 Si le module natif n'est pas supporté (ou manager inexistant), on expose une API neutre
  if (!BLE_SUPPORTED || !manager) {
    return {
      supported: false,
      on: false,
      connected: false,
      granted: false,
      device: undefined,
      printed: false,
      devices: undefined,
      connectToDevice: () => {},
    };
  }

  // État Bluetooth ON/OFF
  React.useEffect(() => {
    const subscription = manager.onStateChange((state) => {
      if (state === State.PoweredOn) {
        setOn(true);
      } else {
        setOn(false);
      }
    }, true);
    return () => subscription.remove();
  }, []);

  // Permissions (Android) quand Bluetooth allumé
  useEffect(() => {
    if (on) {
      requestBluetoothPermission().then((ok) => setGranted(ok));
    }
    // ❗ dépend seulement de "on" pour éviter la boucle infinie
  }, [on]);

  const connectToDevice = async (deviceId: string) => {
    setDevices(undefined);
    const device0 = await manager.connectToDevice(deviceId);
    const device1 = await device0.discoverAllServicesAndCharacteristics();
    setItem("btdevice", device1);
    setDevice(device1);
  };

  const setActiveDevice = async (dev: Device) => {
    setDevices(undefined);
    const connectedDevices = await manager.connectedDevices(dev.serviceUUIDs ?? []);
    const found = connectedDevices.find((d) => d.id === dev.id);
    if (found) {
      const d1 = await found.discoverAllServicesAndCharacteristics();
      setDevice(d1);
    } else {
      connectToDevice(dev.id);
    }
  };

  // Scan & reconnexion si permissions accordées
  useEffect(() => {
    if (granted) {
      const scanAndConnect = () => {
        manager.startDeviceScan(null, null, (error, dev) => {
          if (error) {
            console.log("error scanning", error);
            return;
          }
          if (dev?.name) {
            setDevices((old) => {
              if (!old) return [dev];
              const index = old.findIndex((i) => i.id === dev.id);
              if (index === -1) return [...old, dev];
              return old;
            });
          }
        });
      };

      getItem("btdevice", null).then(async (stored: Device | null) => {
        if (stored) {
          const isConnected = await manager.isDeviceConnected(stored.id);
          console.log({ isConnected });
          if (isConnected) {
            setActiveDevice(stored);
          } else {
            scanAndConnect();
          }
        } else {
          scanAndConnect();
        }
      });
    }

    return () => {
      manager.stopDeviceScan();
    };
  }, [granted]);

  // Impression automatique quand un device est connecté
  useEffect(() => {
    if (!device) return;

    const cb = async () => {
      if (device.serviceUUIDs) {
        try {
          for (let serviceId of device.serviceUUIDs) {
            let ok = false;
            const chars = await device.characteristicsForService(serviceId);
            for (let c of chars) {
              if (c.isWritableWithResponse) {
                const base64Encoded = base64.encode(
                  unescape(encodeURIComponent(text))
                );
                await c.writeWithResponse(base64Encoded);
                ok = true;
                setPrinted(true);
                break;
              }
            }
            if (ok) break;
          }
        } catch (ex) {
          console.log("error", ex);
        }
      }
    };

    cb();
    console.log("device", device);
  }, [device, text]);

  return {
    supported: true,
    on,
    connected: !!device,
    granted,
    device,
    printed,
    devices,
    connectToDevice,
  };
}
