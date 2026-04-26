import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import {
  AppText,
  Card,
  Empty,
  Logo,
  Row,
  SectionTitle,
  StatusPill,
} from "@/components/ui";

export default function AdminDashboard() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, lang, drivers, trips, pricing, logout } = useApp();

  const currency = lang === "ar" ? pricing.currencyAr : pricing.currency;

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const completed = trips.filter((tr) => tr.status === "completed");
    const todayCompleted = completed.filter(
      (tr) => tr.completedAt && tr.completedAt >= today.getTime(),
    );
    const todayRevenue = todayCompleted.reduce(
      (s, tr) => s + (tr.finalFare ?? tr.estimatedFare),
      0,
    );
    const totalRevenue = completed.reduce(
      (s, tr) => s + (tr.finalFare ?? tr.estimatedFare),
      0,
    );
    const onlineDrivers = drivers.filter((d) => d.online).length;
    return {
      todayRevenue,
      totalRevenue,
      todayCompleted: todayCompleted.length,
      totalCompleted: completed.length,
      onlineDrivers,
      totalDrivers: drivers.length,
      activeTrips: trips.filter((tr) =>
        ["searching", "accepted", "arrived", "in_progress"].includes(tr.status),
      ).length,
    };
  }, [trips, drivers]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={["#1a1408", "#0a0a0a"]}
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 16,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <Row justify="space-between">
          <Row gap={10}>
            <Logo size={36} showSubtitle={false} />
            <View>
              <AppText weight="bold" size={14} color={colors.gold}>
                {t("ownerPanel")}
              </AppText>
              <AppText size={10} color={colors.mutedForeground}>
                NASHMI Jordan
              </AppText>
            </View>
          </Row>
          <Pressable
            onPress={() => {
              logout();
              router.replace("/");
            }}
            hitSlop={10}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Feather name="log-out" size={16} color={colors.foreground} />
          </Pressable>
        </Row>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 100,
        }}
      >
        {/* Hero revenue card */}
        <LinearGradient
          colors={["#D4AF37", "#B8941F"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 22,
            padding: 22,
            marginBottom: 16,
          }}
        >
          <Row justify="space-between">
            <AppText size={12} color="rgba(0,0,0,0.7)" weight="semibold">
              {t("totalRevenue")}
            </AppText>
            <Feather name="trending-up" size={18} color="#0a0a0a" />
          </Row>
          <AppText weight="bold" size={32} color="#0a0a0a" style={{ marginTop: 4 }}>
            {stats.totalRevenue.toFixed(2)}{" "}
            <AppText size={14} color="rgba(0,0,0,0.6)">
              {currency}
            </AppText>
          </AppText>
          <Row justify="space-between" style={{ marginTop: 14 }}>
            <View>
              <AppText size={10} color="rgba(0,0,0,0.6)">
                {t("today")}
              </AppText>
              <AppText weight="bold" size={16} color="#0a0a0a">
                {stats.todayRevenue.toFixed(2)} {currency}
              </AppText>
            </View>
            <View>
              <AppText size={10} color="rgba(0,0,0,0.6)">
                {t("trips")} {t("today")}
              </AppText>
              <AppText weight="bold" size={16} color="#0a0a0a">
                {stats.todayCompleted}
              </AppText>
            </View>
          </Row>
        </LinearGradient>

        <Row gap={10} style={{ marginBottom: 10 }}>
          <StatCard
            icon="users"
            label={t("activeDrivers")}
            value={`${stats.onlineDrivers}/${stats.totalDrivers}`}
          />
          <StatCard
            icon="navigation"
            label={t("activeTrips")}
            value={String(stats.activeTrips)}
          />
        </Row>
        <Row gap={10} style={{ marginBottom: 16 }}>
          <StatCard
            icon="check-circle"
            label={t("completedTrips")}
            value={String(stats.totalCompleted)}
          />
          <StatCard
            icon="dollar-sign"
            label={t("avgFare")}
            value={
              stats.totalCompleted > 0
                ? (stats.totalRevenue / stats.totalCompleted).toFixed(1)
                : "0"
            }
          />
        </Row>

        <SectionTitle title={t("recentTrips")} />
        {trips.length === 0 ? (
          <Empty icon="inbox" text={t("noRides")} />
        ) : (
          trips.slice(0, 6).map((tr) => (
            <Card key={tr.id} padding={12} style={{ marginBottom: 8 }}>
              <Row justify="space-between" style={{ marginBottom: 6 }}>
                <AppText size={11} color={colors.mutedForeground}>
                  {new Date(tr.createdAt).toLocaleString(
                    lang === "ar" ? "ar-JO" : "en-JO",
                  )}
                </AppText>
                <StatusPill
                  label={t(tr.status as any)}
                  tone={
                    tr.status === "completed"
                      ? "success"
                      : tr.status === "cancelled"
                        ? "danger"
                        : "gold"
                  }
                />
              </Row>
              <AppText size={12} weight="semibold">
                {lang === "ar"
                  ? tr.pickup.place.nameAr
                  : tr.pickup.place.nameEn}{" "}
                →{" "}
                {lang === "ar"
                  ? tr.destination.place.nameAr
                  : tr.destination.place.nameEn}
              </AppText>
              <Row justify="space-between" style={{ marginTop: 4 }}>
                <AppText size={10} color={colors.mutedForeground}>
                  {tr.driverName ?? "—"} • {t(tr.vehicleType)}
                </AppText>
                <AppText weight="bold" size={13} color={colors.gold}>
                  {(tr.finalFare ?? tr.estimatedFare).toFixed(2)} {currency}
                </AppText>
              </Row>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  const colors = useColors();
  return (
    <Card padding={14} style={{ flex: 1 }}>
      <Row gap={6}>
        <Feather name={icon as any} size={13} color={colors.gold} />
        <AppText size={10} color={colors.mutedForeground}>
          {label}
        </AppText>
      </Row>
      <AppText weight="bold" size={18} style={{ marginTop: 4 }}>
        {value}
      </AppText>
    </Card>
  );
}
