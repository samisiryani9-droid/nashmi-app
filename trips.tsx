import React, { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { AppText, Card, Empty, Row, StatusPill } from "@/components/ui";
import { TripStatus } from "@/contexts/AppContext";

const FILTERS: { key: "all" | TripStatus; labelKey: string }[] = [
  { key: "all", labelKey: "all" },
  { key: "in_progress", labelKey: "tripStarted" },
  { key: "completed", labelKey: "completed" },
  { key: "cancelled", labelKey: "cancelled" },
];

export default function AdminTrips() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, lang, trips, pricing } = useApp();
  const [filter, setFilter] = useState<"all" | TripStatus>("all");
  const currency = lang === "ar" ? pricing.currencyAr : pricing.currency;

  const filtered =
    filter === "all" ? trips : trips.filter((tr) => tr.status === filter);

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: 100,
      }}
      data={filtered}
      keyExtractor={(it) => it.id}
      ListHeaderComponent={
        <>
          <AppText weight="bold" size={22} style={{ marginBottom: 16 }}>
            {t("tripsManagement")}
          </AppText>
          <Row gap={8} style={{ marginBottom: 12, flexWrap: "wrap" }}>
            {FILTERS.map((f) => (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={({ pressed }) => ({
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 999,
                  backgroundColor:
                    filter === f.key ? colors.gold : colors.card,
                  borderWidth: 1,
                  borderColor:
                    filter === f.key ? colors.gold : colors.border,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <AppText
                  size={11}
                  weight="semibold"
                  color={filter === f.key ? "#0a0a0a" : colors.foreground}
                >
                  {t(f.labelKey)}
                </AppText>
              </Pressable>
            ))}
          </Row>
        </>
      }
      ListEmptyComponent={<Empty icon="navigation" text={t("noRides")} />}
      renderItem={({ item }) => (
        <Card padding={14} style={{ marginBottom: 8 }}>
          <Row justify="space-between" style={{ marginBottom: 6 }}>
            <AppText size={11} color={colors.mutedForeground}>
              #{item.id.slice(-6).toUpperCase()} •{" "}
              {new Date(item.createdAt).toLocaleString(
                lang === "ar" ? "ar-JO" : "en-JO",
              )}
            </AppText>
            <StatusPill
              label={t(item.status as any)}
              tone={
                item.status === "completed"
                  ? "success"
                  : item.status === "cancelled"
                    ? "danger"
                    : "gold"
              }
            />
          </Row>
          <View style={{ marginBottom: 6 }}>
            <AppText size={12} weight="semibold">
              ↑{" "}
              {lang === "ar"
                ? item.pickup.place.nameAr
                : item.pickup.place.nameEn}
            </AppText>
            <AppText size={12} weight="semibold">
              ↓{" "}
              {lang === "ar"
                ? item.destination.place.nameAr
                : item.destination.place.nameEn}
            </AppText>
          </View>
          <Row justify="space-between">
            <AppText size={11} color={colors.mutedForeground}>
              {item.driverName ?? "—"} • {t(item.vehicleType)} •{" "}
              {item.estimatedDistanceKm.toFixed(1)} {t("km")}
            </AppText>
            <AppText weight="bold" size={13} color={colors.gold}>
              {(item.finalFare ?? item.estimatedFare).toFixed(2)} {currency}
            </AppText>
          </Row>
        </Card>
      )}
    />
  );
}
