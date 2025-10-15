import AsyncStorage from "@react-native-async-storage/async-storage";

export async function getItem(
  key: string,
  defaultValue: any = null
): Promise<any> {
  try {
    const data = await AsyncStorage.getItem(key);
    if (!data) return defaultValue;
    return JSON.parse(data);
  } catch (ex) {
    return defaultValue;
  }
}

export async function setItem(key: string, value: any): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (ex) {
    return false;
  }
}

export async function deleteItem(key: string): Promise<void> {
  try {
    AsyncStorage.removeItem(key);
  } catch (ex) {}
}

export class RequestStorage {
  static key = "requests";
  static get() {
    return getItem(RequestStorage.key, []) as Promise<string[]>;
  }

  static async add(item: string) {
    const items = await RequestStorage.get();
    items.push(item);
    return setItem(RequestStorage.key, items);
  }

  static async delete(item: string) {
    const items = await RequestStorage.get();
    return setItem(
      RequestStorage.key,
      items.filter((i) => i !== item)
    );
  }

  static async clear() {
    return setItem(RequestStorage.key, []);
  }
}
