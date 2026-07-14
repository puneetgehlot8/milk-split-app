import AsyncStorage from "@react-native-async-storage/async-storage";


export interface AppSettings {
    milkPerDay: string;
    milkPrice: string;
    fiberBill: string;
}

const STORAGE_KEY = "@milk_split_history";
const SETTINGS_KEY = "@milk_split_settings";

export type SavedCalculation = {
  id: string;
  month: string;

  daysTaken: number;
  milkPerDay: number;
  milkPrice: number;
  fiberBill: number;

  totalMilkCost: number;
  yourMilkShare: number;
  friendFiberShare: number;

  settlement: number;

  createdAt: string;
};

export async function getHistory(): Promise<SavedCalculation[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);

    if (!data) {
      return [];
    }

    return JSON.parse(data);
  } catch (error) {
    console.log(error);
    return [];
  }
}

export async function saveCalculation(
  calculation: SavedCalculation
): Promise<"saved" | "updated"> {
  try {
    const history = await getHistory();

    const existingIndex = history.findIndex(
      item => item.month === calculation.month
    );

    let action: "saved" | "updated";

    if (existingIndex >= 0) {
      history[existingIndex] = calculation;
      action = "updated";
    } else {
      history.unshift(calculation);
      action = "saved";
    }

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(history)
    );

    return action;
  } catch (error) {
    console.log(error);
    throw error;
  }
}


export async function saveSettings(settings: AppSettings) {
  try {
    await AsyncStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(settings)
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
}

export async function getSettings(): Promise<AppSettings | null> {
  try {
    const value = await AsyncStorage.getItem(SETTINGS_KEY);

    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export async function deleteCalculation(id: string) {
  try {
    const history = await getHistory();

    const updatedHistory = history.filter(
      item => item.id !== id
    );

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedHistory)
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
}