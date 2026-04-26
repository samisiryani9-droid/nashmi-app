import { Feather } from "@expo/vector-icons";
import React from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import {
  AppText,
  Avatar,
  Card,
  Empty,
  Row,
  StatusPill,
} from "@/components/ui";

export default function AdminDrivers() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, drivers, setDriverStatus } = useApp();

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: 100,
      }}
      data={drivers}
      keyExtractor={(it) => it.id}
      ListHeaderComponent={
        <AppText weight="bold" size={22} style={{ marginBottom: 16 }}>
          {t("driversManagement")}
        </AppText>
      }
      ListEmptyComponent={<Empty icon="users" text={t("noRides")} />}
      renderItem={({ item }) => {
        const approved = item.status === "approved";
        return (
          <Card padding={14} style={{ marginBottom: 10 }}>
            <Row gap={12} style={{ marginBottom: 10 }}>
              <Avatar size={48} name={item.fullName} />
              <View style={{ flex: 1 }}>
                <Row gap={6}>
                  <AppText weight="bold" size={14}>
                    {item.fullName}
                  </AppText>
                  {item.isOnline ? (
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: colors.success,
                      }}
                    />
                  ) : null}
                </Row>
                <AppText size={11} color={colors.mutedForeground}>
                  {item.phone} • {item.plateNumber}
                </AppText>
                <Row gap={6} style={{ marginTop: 4 }}>
                  <AppText size={10} color={colors.gold}>
                    {t(item.vehicleType)}
                  </AppText>
                  <AppText size={10} color={colors.mutedForeground}>
                    •
                  </AppText>
                  <AppText size={10} color={colors.mutedForeground}>
                    {t(item.engineType)}
                  </AppText>
                  {item.rating > 0 ? (
                    <AppText size={10} color={colors.mutedForeground}>
                      • ⭐ {item.rating.toFixed(1)}
                    </AppText>
                  ) : null}
                </Row>
              </View>
              <StatusPill
                label={
                  item.status === "approved"
                    ? t("approved")
                    : item.status === "rejected"
                      ? t("rejected")
                      : item.status === "suspended"
                        ? t("suspended")
                        : t("pending")
                }
                tone={
                  approved
                    ? "success"
                    : item.status === "rejected" || item.status === "suspended"
                      ? "danger"
                      : "warning"
                }
              />
            </Row>

            <Row gap={8}>
              <Pressable
                onPress={() =>
                  setDriverStatus(item.id, approved ? "suspended" : "approved")
                }
                style={({ pressed }) => ({
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 10,
                  backgroundColor: approved ? colors.card : colors.gold,
                  borderWidth: 1,
                  borderColor: approved ? colors.border : colors.gold,
                  alignItems: "center",
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Row gap={6}>
                  <Feather
                    name={approved ? "x" : "check"}
                    size={13}
                    color={approved ? colors.foreground : "#0a0a0a"}
                  />
                  <AppText
                    size={12}
                    weight="semibold"
                    color={approved ? colors.foreground : "#0a0a0a"}
                  >
                    {approved ? t("revoke") : t("approve")}
                  </AppText>
                </Row>
              </Pressable>
            </Row>
          </Card>
        );
      }}
    />
  );
}
