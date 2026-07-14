import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { Colors } from "../constants/Colors";
import { saveCalculation, getSettings, saveSettings } from "../storage/storage";
import { calculateSettlement } from "../utils/calculator";
import type { RootStackParamList } from "../App";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

type HomeScreenNavigationProp =
    NativeStackNavigationProp<RootStackParamList, "Home">;

export default function HomeScreen() {

    const navigation = useNavigation<HomeScreenNavigationProp>();

    const { isDark, colors, toggleTheme } = useTheme();

    const [daysTaken, setDaysTaken] = useState("29");
    const [milkPerDay, setMilkPerDay] = useState("1.5");
    const [milkPrice, setMilkPrice] = useState("65");
    const [fiberBill, setFiberBill] = useState("824.82");


    const [tempMilkPerDay, setTempMilkPerDay] = useState("");
    const [tempMilkPrice, setTempMilkPrice] = useState("");
    const [tempFiberBill, setTempFiberBill] = useState("");


    const bottomSheetRef = useRef<BottomSheet>(null);
    const snapPoints = useMemo(() => ["45%"], []);

    const openSettings = () => {
        setTempMilkPerDay(milkPerDay);
        setTempMilkPrice(milkPrice);
        setTempFiberBill(fiberBill);

        bottomSheetRef.current?.expand();
    };
    const currentMonth = new Date().toLocaleString("default", {
        month: "long",
        year: "numeric",
    });

    const result = useMemo(() => {
        return calculateSettlement(
            Number(daysTaken) || 0,
            Number(milkPerDay) || 0,
            Number(milkPrice) || 0,
            Number(fiberBill) || 0
        );
    }, [daysTaken, milkPerDay, milkPrice, fiberBill]);

    const isYouPay = result.settlement >= 0;

    const handleSave = async () => {
        try {

            if (
                !daysTaken.trim() ||
                !milkPerDay.trim() ||
                !milkPrice.trim() ||
                !fiberBill.trim()
            ) {
                Alert.alert(
                    "Missing Information",
                    "Please fill in all fields."
                );
                return;
            }

            const milk = Number(milkPerDay);
            const price = Number(milkPrice);
            const fiber = Number(fiberBill);
            const days = Number(daysTaken);

            if (days < 1 || days > 31) {
                Alert.alert(
                    "Invalid Days",
                    "Days taken must be between 1 and 31."
                );
                return;
            }

            if (milk <= 0) {
                Alert.alert(
                    "Invalid Milk",
                    "Milk per day must be greater than 0."
                );
                return;
            }

            if (price <= 0) {
                Alert.alert(
                    "Invalid Price",
                    "Milk price must be greater than 0."
                );
                return;
            }

            if (fiber < 0) {
                Alert.alert(
                    "Invalid Fiber Bill",
                    "Fiber bill cannot be negative."
                );
                return;
            }

            if (
                !isFinite(result.totalMilkCost) ||
                !isFinite(result.yourMilkShare) ||
                !isFinite(result.friendFiberShare) ||
                !isFinite(result.settlement)
            ) {
                Alert.alert(
                    "Calculation Error",
                    "Please check your inputs and try again."
                );
                return;
            }

            const action = await saveCalculation({
                id: currentMonth,
                month: currentMonth,

                daysTaken: Number(daysTaken),
                milkPerDay: Number(milkPerDay),
                milkPrice: Number(milkPrice),
                fiberBill: Number(fiberBill),

                totalMilkCost: result.totalMilkCost,
                yourMilkShare: result.yourMilkShare,
                friendFiberShare: result.friendFiberShare,

                settlement: result.settlement,

                createdAt: new Date().toISOString(),
            });

            Alert.alert(
                action === "saved"
                    ? "Calculation Saved ✅"
                    : "Calculation Updated 🔄",

                `${currentMonth}
Settlement: ₹${Math.abs(result.settlement).toFixed(2)}
${isYouPay ? "You Pay Friend" : "Friend Pays You"}`
            );
        } catch {
            Alert.alert("Error", "Unable to save calculation.");
        }
    };


    const handleSaveSettings = async () => {
        if (
            !tempMilkPerDay.trim() ||
            !tempMilkPrice.trim() ||
            !tempFiberBill.trim()
        ) {
            Alert.alert(
                "Missing Information",
                "Please fill in all fields."
            );
            return;
        }

        const milk = Number(tempMilkPerDay);
        const price = Number(tempMilkPrice);
        const fiber = Number(tempFiberBill);

        if (milk <= 0) {
            Alert.alert(
                "Invalid Milk",
                "Milk per day must be greater than 0."
            );
            return;
        }

        if (price <= 0) {
            Alert.alert(
                "Invalid Price",
                "Milk price must be greater than 0."
            );
            return;
        }

        if (fiber < 0) {
            Alert.alert(
                "Invalid Fiber Bill",
                "Fiber bill cannot be negative."
            );
            return;
        }

        if (
            tempMilkPerDay.trim() === milkPerDay &&
            tempMilkPrice.trim() === milkPrice &&
            tempFiberBill.trim() === fiberBill
        ) {
            Alert.alert(
                "No Changes",
                "Settings are already up to date."
            );
            return;
        }

        try {
            const settings = {
                milkPerDay: tempMilkPerDay.trim(),
                milkPrice: tempMilkPrice.trim(),
                fiberBill: tempFiberBill.trim(),
            };

            await saveSettings(settings);

            setMilkPerDay(settings.milkPerDay);
            setMilkPrice(settings.milkPrice);
            setFiberBill(settings.fiberBill);

            bottomSheetRef.current?.close();

            Alert.alert(
                "Success",
                "Settings updated successfully."
            );
        } catch {
            Alert.alert(
                "Error",
                "Failed to save settings."
            );
        }
    };

    const loadSettings = async () => {
        try {
            const settings = await getSettings();

            if (!settings) return;

            setMilkPerDay(settings.milkPerDay);
            setMilkPrice(settings.milkPrice);
            setFiberBill(settings.fiberBill);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        loadSettings();
    }, []);


    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaView
                style={[
                    styles.container,
                    {
                        backgroundColor: colors.background,
                    },
                ]}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    {/* HEADER */}

                    <View style={styles.header}>
                        <View>
                            <Text
                                style={[
                                    styles.title,
                                    {
                                        color: colors.text,
                                    },
                                ]}
                            >
                                🥛 Milk Split
                            </Text>

                            <Text
                                style={[
                                    styles.subtitle,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                {currentMonth}
                            </Text>
                        </View>

                        <View style={styles.headerActions}>
                            {/* <TouchableOpacity
                                style={[
                                    styles.iconButton,
                                    {
                                        backgroundColor: colors.card,
                                        borderColor: colors.border,
                                    },
                                ]}
                                onPress={openSettings}
                            >
                                <Ionicons
                                    name="settings-outline"
                                    size={22}
                                    color={colors.text}
                                />
                            </TouchableOpacity> */}

                            <TouchableOpacity
                                style={[
                                    styles.iconButton,
                                    {
                                        backgroundColor: colors.card,
                                        borderColor: colors.border,
                                    },
                                ]}
                                onPress={() => navigation.navigate("History")}
                            >
                                <Ionicons
                                    name="time-outline"
                                    size={22}
                                    color={colors.text}
                                />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.iconButton,
                                    {
                                        backgroundColor: colors.card,
                                        borderColor: colors.border,
                                    },
                                ]}
                                onPress={toggleTheme}
                            >
                                <Ionicons
                                    name={isDark ? "moon" : "sunny"}
                                    size={22}
                                    color={colors.text}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Monthly Settings CARD */}

                    <View
                        style={[
                            styles.card,
                            {
                                backgroundColor: colors.card,
                                borderColor: colors.border,
                            },
                        ]}
                    >
                        <View style={styles.cardHeader}>
                            <Text
                                style={[
                                    styles.cardTitle,
                                    {
                                        color: colors.text,
                                        marginBottom: 0, // Override the old style
                                    },
                                ]}
                            >
                                ⚙ Monthly Settings
                            </Text>

                            <TouchableOpacity
                                onPress={openSettings}
                                style={[
                                    styles.editChip,
                                    {
                                        backgroundColor: colors.card,
                                        borderColor: colors.border,
                                    },
                                ]}
                            >
                                <Ionicons
                                    name="settings-outline"
                                    size={15}
                                    color={colors.primary}
                                />

                                <Text
                                    style={[
                                        styles.editChipText,
                                        {
                                            color: colors.primary,
                                        },
                                    ]}
                                >
                                    Edit
                                </Text>
                            </TouchableOpacity>
                        </View>


                        <View style={styles.inputGroup}>
                            <Text
                                style={[
                                    styles.label,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Days Taken
                            </Text>

                            <TextInput
                                value={daysTaken}
                                onChangeText={setDaysTaken}
                                keyboardType="number-pad"
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: colors.input,
                                        borderColor: colors.border,
                                        color: colors.text,
                                    },
                                ]}
                            />
                        </View>

                        <View style={styles.readOnlyRow}>
                            <Text
                                style={[
                                    styles.readOnlyLabel,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Milk / Day (L)
                            </Text>

                            <Text
                                style={[
                                    styles.readOnlyValue,
                                    {
                                        color: colors.text,
                                    },
                                ]}
                            >
                                {milkPerDay} L
                            </Text>
                        </View>


                        <View style={styles.readOnlyRow}>
                            <Text
                                style={[
                                    styles.readOnlyLabel,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Price / Liter (₹)
                            </Text>

                            <Text
                                style={[
                                    styles.readOnlyValue,
                                    {
                                        color: colors.text,
                                    },
                                ]}
                            >
                                ₹{milkPrice}
                            </Text>
                        </View>

                        <View style={styles.readOnlyRow}>
                            <Text
                                style={[
                                    styles.readOnlyLabel,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Fiber Bill  (₹)
                            </Text>

                            <Text
                                style={[
                                    styles.readOnlyValue,
                                    {
                                        color: colors.text,
                                    },
                                ]}
                            >
                                ₹{fiberBill}
                            </Text>
                        </View>

                    </View>


                    {/* RESULT CARD */}

                    <View
                        style={[
                            styles.card,
                            {
                                backgroundColor: colors.card,
                                borderColor: colors.border,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.cardTitle,
                                {
                                    color: colors.text,
                                },
                            ]}
                        >
                            💰 Settlement
                        </Text>

                        <View style={styles.row}>
                            <Text
                                style={[
                                    styles.rowLabel,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Milk Cost
                            </Text>

                            <Text
                                style={[
                                    styles.rowValue,
                                    {
                                        color: colors.text,
                                    },
                                ]}
                            >
                                ₹{result.totalMilkCost.toFixed(2)}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text
                                style={[
                                    styles.rowLabel,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Your Milk Share
                            </Text>

                            <Text
                                style={[
                                    styles.rowValue,
                                    {
                                        color: colors.text,
                                    },
                                ]}
                            >
                                ₹{result.yourMilkShare.toFixed(2)}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text
                                style={[
                                    styles.rowLabel,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Friend Fiber Share
                            </Text>

                            <Text
                                style={[
                                    styles.rowValue,
                                    {
                                        color: colors.text,
                                    },
                                ]}
                            >
                                ₹{result.friendFiberShare.toFixed(2)}
                            </Text>
                        </View>

                        <View
                            style={[
                                styles.totalCard,
                                {
                                    backgroundColor: isYouPay
                                        ? colors.primary
                                        : colors.success,
                                },
                            ]}
                        >
                            <Text style={styles.totalLabel}>
                                {isYouPay ? "YOU PAY FRIEND" : "FRIEND PAYS YOU"}
                            </Text>

                            <Text style={styles.totalAmount}>
                                ₹{Math.abs(result.settlement).toFixed(2)}
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        activeOpacity={0.9}
                        style={[
                            styles.saveButton,
                            {
                                backgroundColor: colors.primary,
                            },
                        ]}
                        onPress={handleSave}
                    >
                        <Ionicons
                            name="save-outline"
                            size={20}
                            color="white"
                        />

                        <Text style={styles.saveText}>
                            Save {currentMonth}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
                <BottomSheet
                    ref={bottomSheetRef}
                    index={-1}
                    snapPoints={snapPoints}
                    enablePanDownToClose
                    backgroundStyle={{
                        backgroundColor: colors.card,
                    }}
                    handleIndicatorStyle={{
                        backgroundColor: colors.border,
                    }}
                >
                    <BottomSheetView
                        style={[
                            styles.bottomSheetContent,
                            {
                                backgroundColor: colors.card,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.bottomSheetTitle,
                                {
                                    color: colors.text,
                                },
                            ]}
                        >
                            ⚙ Monthly Settings
                        </Text>

                        <View style={styles.inputGroup}>
                            <Text
                                style={[
                                    styles.label,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Milk / Day (L)
                            </Text>

                            <TextInput
                                value={tempMilkPerDay}
                                onChangeText={setTempMilkPerDay}
                                keyboardType="numeric"
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: colors.card,
                                        borderColor: colors.border,
                                        color: colors.text,
                                    },
                                ]}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text
                                style={[
                                    styles.label,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Price / Liter (₹)
                            </Text>

                            <TextInput
                                value={tempMilkPrice}
                                onChangeText={setTempMilkPrice}
                                keyboardType="numeric"
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: colors.card,
                                        borderColor: colors.border,
                                        color: colors.text,
                                    },
                                ]}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text
                                style={[
                                    styles.label,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                Fiber Bill (₹)
                            </Text>

                            <TextInput
                                value={tempFiberBill}
                                onChangeText={setTempFiberBill}
                                keyboardType="numeric"
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: colors.card,
                                        borderColor: colors.border,
                                        color: colors.text,
                                    },
                                ]}
                            />
                        </View>

                        <TouchableOpacity
                            activeOpacity={0.8}
                            style={[
                                styles.saveButton,
                                {
                                    backgroundColor: colors.primary,
                                    marginTop: 10,
                                },
                            ]}
                            onPress={handleSaveSettings}
                        >
                            <Text style={styles.saveText}>
                                Save Changes
                            </Text>
                        </TouchableOpacity>
                    </BottomSheetView>
                </BottomSheet>
            </SafeAreaView>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
    },

    content: {
        padding: 20,
        paddingBottom: 40,
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 24,
    },

    themeContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    title: {
        fontSize: 30,
        fontWeight: "700",
    },

    subtitle: {
        marginTop: 4,
        fontSize: 15,
        fontWeight: "500",
    },

    card: {
        borderRadius: 18,
        borderWidth: 1,
        padding: 18,
        marginBottom: 18,

        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: {
            width: 0,
            height: 4,
        },

        elevation: 2,
    },

    cardTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 18,
    },

    inputGroup: {
        marginBottom: 16,
    },

    label: {
        fontSize: 14,
        fontWeight: "500",
        marginBottom: 8,
    },

    input: {
        height: 52,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
    },

    rowLabel: {
        fontSize: 15,
    },

    rowValue: {
        fontSize: 15,
        fontWeight: "600",
    },
    totalCard: {
        marginTop: 20,
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 16,
        alignItems: "center",
    },

    totalLabel: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "600",
        letterSpacing: 1,
    },

    totalAmount: {
        color: "#FFFFFF",
        fontSize: 34,
        fontWeight: "700",
        marginTop: 8,
    },

    saveButton: {
        height: 56,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        gap: 8,
        marginBottom: 30,
    },

    saveText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },

    readOnlyRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",

        paddingVertical: 10,

        // borderTopWidth: 1,
    },

    readOnlyLabel: {
        fontSize: 15,
    },

    readOnlyValue: {
        fontSize: 16,
        fontWeight: "600",
    },
    headerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },

    iconButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 18,
    },

    editChip: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },

    editChipText: {
        marginLeft: 4,
        fontSize: 13,
        fontWeight: "600",
    },
    bottomSheetContent: {
        flex: 1,
        padding: 20,
    },

    bottomSheetTitle: {
        fontSize: 22,
        fontWeight: "700",
        marginBottom: 20,
    },
});