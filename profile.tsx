import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import {
  Avatar,
  AppText,
  Card,
  Divider,
  GoldButton,
  Row,
  SectionTitle,
} from "@/components/ui";

export default function CustomerProfile() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, lang, setLang, user, logout, trips, pricing } = useApp();

  const currency = lang === "ar" ? pricing.currencyAr : pricing.currency;
  const myTrips = trips
    .filter((tr) => tr.customerId === user?.id)
    .slice(0, 5);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: 100,
      }}
    >
      <Row justify="space-between" style={{ marginBottom: 16 }}>
        <AppText weight="bold" size={22}>
          {t("profile")}
        </AppText>
        <Pressable
          onPress={() => setLang(lang === "ar" ? "en" : "ar")}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 999,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.gold,
          }}
        >
          <AppText size={11} color={colors.gold} weight="semibold">
            {t("switchLanguage")}
          </AppText>
        </Pressable>
      </Row>

      <Card padding={20} style={{ marginBottom: 18 }}>
        <Row gap={14}>
          <Avatar size={64} name={user?.name ?? user?.phone ?? "?"} />
          <View style={{ flex: 1 }}>
            <AppText weight="bold" size={17}>
              {user?.name || t("fullName")}
            </AppText>
            <AppText size={12} color={colors.mutedForeground}>
              {user?.phone}
            </AppText>
            <View
              style={{
                marginTop: 6,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 999,
                backgroundColor: colors.goldGlow,
                alignSelf: "flex-start",
              }}
            >
              <AppText size={10} weight="semibold" color={colors.gold}>
                NASHMI Customer
              </AppText>
            </View>
          </View>
        </Row>
      </Card>

      <SectionTitle title={t("rideHistory")} />
      {myTrips.length === 0 ? (
        <Card padding={20}>
          <AppText size={13} color={colors.mutedForeground} align="center">
            {t("noRides")}
          </AppText>
        </Card>
      ) : (
        myTrips.map((tr) => (
          <Card key={tr.id} padding={14} style={{ marginBottom: 8 }}>
            <Row justify="space-between">
              <View style={{ flex: 1 }}>
                <AppText weight="semibold" size={13}>
                  {lang === "ar"
                    ? tr.pickup.place.nameAr
                    : tr.pickup.place.nameEn}{" "}
                  →{" "}
                  {lang === "ar"
                    ? tr.destination.place.nameAr
                    : tr.destination.place.nameEn}
                </AppText>
                <AppText size={11} color={colors.mutedForeground}>
                  {new Date(tr.createdAt).toLocaleDateString(
                    lang === "ar" ? "ar-JO" : "en-JO",
                  )}{" "}
                  • {t(tr.vehicleType)} • {t(tr.serviceLevel)}
                </AppText>
              </View>
              <AppText weight="bold" size={14} color={colors.gold}>
                {tr.finalFare?.toFixed(2) ?? tr.estimatedFare.toFixed(2)}{" "}
                {currency}
              </AppText>
            </Row>
          </Card>
        ))
      )}

      <Divider />

      <Card padding={4} style={{ marginBottom: 18 }}>
        <SettingRow icon="bell" label={t("notifications")} />
        <Divider />
        <SettingRow icon="help-circle" label={t("help")} />
        <Divider />
        <SettingRow icon="info" label={t("about")} />
      </Card>

      <GoldButton
        label={t("logout")}
        iconLeft="log-out"
        variant="outline"
        onPress={() => {
          logout();
          router.replace("/");
        }}
      />
    </ScrollView>
  );
}

function SettingRow({ icon, label }: { icon: string; label: string }) {
  const colors = useColors();
  const { lang } = useApp();
  return (
    <Pressable
      style={({ pressed }) => ({
        flexDirection: lang === "ar" ? "row-reverse" : "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: colors.goldGlow,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name={icon as any} size={16} color={colors.gold} />
      </View>
      <AppText size={14} weight="semibold" style={{ flex: 1 }}>
        {label}
      </AppText>
      <Feather
        name={lang === "ar" ? "chevron-left" : "chevron-right"}
        size={18}
        color={colors.mutedForeground}
      />
    </Pressable>
  );
}
