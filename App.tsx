import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import HomeScreen from "./screens/HomeScreen";
import HistoryScreen from "./screens/HistoryScreen";
import { ThemeProvider } from "./context/ThemeContext";

export type RootStackParamList = {
    Home: undefined;
    History: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ThemeProvider>
                <NavigationContainer>
                    <Stack.Navigator
                        screenOptions={{
                            headerShown: false,
                        }}
                    >
                        <Stack.Screen
                            name="Home"
                            component={HomeScreen}
                        />

                        <Stack.Screen
                            name="History"
                            component={HistoryScreen}
                        />
                    </Stack.Navigator>
                </NavigationContainer>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}