import React, {
    createContext,
    useContext,
    useMemo,
    useState,
    ReactNode,
    useEffect,
} from "react";

import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { Colors } from "../constants/Colors";

const THEME_KEY = "@milk_split_theme";

type ThemeContextType = {
    isDark: boolean;
    colors: typeof Colors.light;
    toggleTheme: () => Promise<void>;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

type ThemeProviderProps = {
    children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
    const systemTheme = useColorScheme();

    const [isDark, setIsDark] = useState(systemTheme === "dark");

    useEffect(() => {
        loadTheme();
    }, [systemTheme]);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem(THEME_KEY);

            if (savedTheme === null) {
                // First launch → follow device theme
                setIsDark(systemTheme === "dark");
            } else {
                // User already selected a theme
                setIsDark(savedTheme === "dark");
            }
        } catch (error) {
            console.log(error);
        }
    };

    const toggleTheme = async () => {
        try {
            const nextTheme = !isDark;

            setIsDark(nextTheme);

            await AsyncStorage.setItem(
                THEME_KEY,
                nextTheme ? "dark" : "light"
            );
        } catch (error) {
            console.log(error);
        }
    };

    const colors = useMemo(
        () => (isDark ? Colors.dark : Colors.light),
        [isDark]
    );

    return (
        <ThemeContext.Provider
            value={{
                isDark,
                colors,
                toggleTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error(
            "useTheme must be used inside ThemeProvider"
        );
    }

    return context;
}