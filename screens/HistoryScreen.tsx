import React, { useCallback, useState, useRef, useMemo } from "react";
import {
    StyleSheet,
    Text,
    View,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { FlatList } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import BottomSheet, {
    BottomSheetView,
} from "@gorhom/bottom-sheet";

import { getHistory, SavedCalculation, deleteCalculation } from "../storage/storage";
import { Colors } from "../constants/Colors";
import { useTheme } from "../context/ThemeContext";


export default function HistoryScreen() {

    const { colors } = useTheme();
    const [history, setHistory] = useState<SavedCalculation[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] =
        useState<SavedCalculation | null>(null);

    const detailsSheetRef = useRef<BottomSheet>(null);
    const snapPoints = useMemo(
        () => ["75%"],
        []
    );
    const loadHistory = async () => {
        try {
            const data = await getHistory();

            setHistory(
                [...data].sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                )
            );
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const openDetails = (item: SavedCalculation) => {
        setSelectedItem(item);

        detailsSheetRef.current?.expand();
    };

    const closeDetails = () => {
        detailsSheetRef.current?.close();

    };

    const handleDelete = () => {
        if (!selectedItem) return;

        Alert.alert(
            "Delete Calculation",
            `Delete ${selectedItem.month} calculation?`,
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteCalculation(selectedItem.id);

                            closeDetails();

                            loadHistory();
                        } catch {
                            Alert.alert(
                                "Error",
                                "Failed to delete calculation."
                            );
                        }
                    },
                },
            ]
        );
    };

    useFocusEffect(
        useCallback(() => {
            loadHistory();
        }, [])
    );



    if (loading) {
        return (
            <SafeAreaView style={[
                styles.container,
                {
                    backgroundColor: colors.background,
                },
            ]}>
                <ActivityIndicator size="large" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[
            styles.container,
            {
                backgroundColor: colors.background,
            },
        ]}>
            <View style={styles.historyHeader}>
                <Text
                    style={[
                        styles.historyTitle,
                        {
                            color: colors.text,
                        },
                    ]}
                >
                    🕘  History
                </Text>

                <Text
                    style={[
                        styles.historySubtitle,
                        {
                            color: colors.secondary,
                        },
                    ]}
                >
                    Your saved calculations
                </Text>
                <View
    style={[
        styles.headerDivider,
        {
            backgroundColor: colors.border,
        },
    ]}
/>
            </View>
            {history.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons
                        name="document-text-outline"
                        size={64}
                        color={colors.secondary}
                    />

                    <Text
                        style={[
                            styles.emptyTitle,
                            {
                                color: colors.text,
                            },
                        ]}
                    >
                        No Saved History
                    </Text>

                    <Text
                        style={[
                            styles.emptySubtitle,
                            {
                                color: colors.secondary,
                            },
                        ]}
                    >
                        Your monthly calculations{"\n"}will appear here.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ paddingBottom: 20, backgroundColor: colors.background, }}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[
                                styles.historyCard,
                                {
                                    backgroundColor: colors.card,
                                    borderColor: colors.border,
                                },
                            ]}
                            onPress={() => openDetails(item)}
                        >
                            <View style={styles.historyTopRow}>
                                <Text
                                    style={[
                                        styles.monthText,
                                        {
                                            color: colors.text,
                                        },
                                    ]}
                                >
                                    📅 {item.month}
                                </Text>

                                <Ionicons
                                    name="chevron-forward"
                                    size={20}
                                    color={colors.secondary}
                                />
                            </View>

                            <Text
                                style={[
                                    styles.statusText,
                                    {
                                        color:
                                            item.settlement >= 0
                                                ? colors.danger
                                                : colors.success,
                                    },
                                ]}
                            >
                                {item.settlement >= 0
                                    ? "You Pay Friend"
                                    : "Friend Pays You"}
                            </Text>

                            <Text
                                style={[
                                    styles.amountText,
                                    {
                                        color: colors.text,
                                    },
                                ]}
                            >
                                ₹{Math.abs(item.settlement).toFixed(2)}
                            </Text>

                            <Text
                                style={[
                                    styles.daysText,
                                    {
                                        color: colors.secondary,
                                    },
                                ]}
                            >
                                🥛 {item.daysTaken} Days Taken
                            </Text>
                        </TouchableOpacity>
                    )}
                />





            )}


            <BottomSheet
                ref={detailsSheetRef}
                index={-1}
                snapPoints={snapPoints}
                enablePanDownToClose

                backgroundStyle={{
                    backgroundColor: colors.card,
                }}

                handleIndicatorStyle={{
                    backgroundColor: colors.border,
                }}

                onClose={() => setSelectedItem(null)}
            >
                <BottomSheetView
                    style={[
                        styles.bottomSheetContent,
                        {
                            backgroundColor: colors.card,
                        },
                    ]}
                >
                    {selectedItem && (
                        <>
                            <View style={{ marginBottom: 20 }}>
                                <Text
                                    style={[
                                        styles.modalTitle,
                                        {
                                            color: colors.text,
                                        },
                                    ]}
                                >
                                    📅 {selectedItem.month}
                                </Text>

                                <Text
                                    style={{
                                        color: colors.secondary,
                                        fontSize: 14,
                                        marginTop: 4,
                                    }}
                                >
                                    Saved on
                                </Text>

                                <Text
                                    style={{
                                        color: colors.text,
                                        fontSize: 15,
                                        fontWeight: "600",
                                        marginTop: 2,
                                    }}
                                >
                                    {new Date(selectedItem.createdAt).toLocaleString("en-IN", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                        hour: "numeric",
                                        minute: "2-digit",
                                    })}
                                </Text>
                            </View>

                            <View style={styles.modalRow}>
                                <Text style={{ color: colors.secondary }}>
                                    Days Taken
                                </Text>

                                <Text style={{ color: colors.text }}>
                                    {selectedItem.daysTaken}
                                </Text>
                            </View>

                            <View style={styles.modalRow}>
                                <Text style={{ color: colors.secondary }}>
                                    Milk Cost
                                </Text>

                                <Text style={{ color: colors.text }}>
                                    ₹{selectedItem.totalMilkCost.toFixed(2)}
                                </Text>
                            </View>

                            <View style={styles.modalRow}>
                                <Text style={{ color: colors.secondary }}>
                                    Your Share
                                </Text>

                                <Text style={{ color: colors.text }}>
                                    ₹{selectedItem.yourMilkShare.toFixed(2)}
                                </Text>
                            </View>

                            <View style={styles.modalRow}>
                                <Text style={{ color: colors.secondary }}>
                                    Friend Fiber
                                </Text>

                                <Text style={{ color: colors.text }}>
                                    ₹{selectedItem.friendFiberShare.toFixed(2)}
                                </Text>
                            </View>

                            <View
                                style={[
                                    styles.divider,
                                    {
                                        backgroundColor: colors.border,
                                    },
                                ]}
                            />

                            <Text
                                style={[
                                    styles.statusText,
                                    {
                                        textAlign: "center",
                                        color:
                                            selectedItem.settlement >= 0
                                                ? colors.danger
                                                : colors.success,
                                    },
                                ]}
                            >
                                {selectedItem.settlement >= 0
                                    ? "YOU PAY FRIEND"
                                    : "FRIEND PAYS YOU"}
                            </Text>

                            <Text
                                style={[
                                    styles.amountText,
                                    {
                                        textAlign: "center",
                                        color:
                                            selectedItem.settlement >= 0
                                                ? colors.danger
                                                : colors.success,
                                    },
                                ]}
                            >
                                ₹{Math.abs(selectedItem.settlement).toFixed(2)}
                            </Text>

                            <View style={{ marginTop: 30 }} >
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    style={[
                                        styles.deleteButton,
                                        {
                                            backgroundColor: colors.danger,
                                        },
                                    ]}
                                    onPress={handleDelete}
                                >
                                    <View
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <Ionicons
                                            name="trash-outline"
                                            size={20}
                                            color="#fff"
                                        />

                                        <Text
                                            style={[
                                                styles.buttonText,
                                                {
                                                    marginLeft: 8,
                                                },
                                            ]}
                                        >
                                            Delete Calculation
                                        </Text>
                                    </View>
                                </TouchableOpacity>


                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    style={[
                                        styles.secondaryButton,
                                        {
                                            borderColor: colors.border,
                                            marginTop: 12,
                                            backgroundColor: colors.card,

                                        },
                                    ]}
                                    onPress={closeDetails}
                                >
                                    <Text
                                        style={[
                                            styles.secondaryButtonText,
                                            {
                                                color: colors.text,
                                            },
                                        ]}
                                    >
                                        Close
                                    </Text>
                                </TouchableOpacity>


                            </View>
                        </>
                    )}
                </BottomSheetView>
            </BottomSheet>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },

    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 30,
    },

    emptyTitle: {
        marginTop: 20,
        fontSize: 22,
        fontWeight: "700",
    },

    emptySubtitle: {
        marginTop: 10,
        fontSize: 15,
        textAlign: "center",
        lineHeight: 22,
    },


    historyCard: {
        borderWidth: 1,
        borderRadius: 18,

        padding: 18,

        marginBottom: 16,
    },

    historyTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    monthText: {
        fontSize: 18,
        fontWeight: "700",
    },

    statusText: {
        marginTop: 12,
        fontSize: 15,
        fontWeight: "600",
    },

    amountText: {
        marginTop: 8,
        fontSize: 30,
        fontWeight: "700",
    },

    daysText: {
        marginTop: 10,
        fontSize: 14,
    },

    modalTitle: {
        fontSize: 22,
        fontWeight: "700",
        marginBottom: 20,
    },

    modalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16,
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },
    divider: {
        height: 1,
        marginVertical: 18,
    },

    buttonRow: {
        flexDirection: "row",
        marginTop: 20,
        gap: 12,
    },

    secondaryButton: {
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: "center",
    },

    deleteButton: {
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: "center",
    },
    bottomSheetContent: {
        flex: 1,
        padding: 20,
    },

    secondaryButtonText: {
        fontSize: 16,
        fontWeight: "600",
    },
    historyHeader: {
        marginBottom: 20,
    },

    historyTitle: {
        fontSize: 30,
        fontWeight: "700",
        flexDirection: "row",
    },

    historySubtitle: {
        marginTop: 4,
        fontSize: 15,
    },
    headerDivider: {
    height: 1,
    marginTop: 20,
    marginBottom: 15,
},
})