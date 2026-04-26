import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import {
  AppInput,
  AppText,
  GoldButton,
  Logo,
  Row,
} from "@/components/ui";

const ADMIN_PASSWORD = "nashmi2026";

export default function AdminAuth() {
  const colors = useColors();
  const router = useRouter();
  const { t, loginWithPhone } = useApp();
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleLogin = () => {
    if (password.trim() !== ADMIN_PASSWORD) {
      setError(t("wrongPassword"));
      return;
    }
    loginWithPhone("00000000", "admin", "Owner");
    router.replace("/admin");
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 16,
        paddingHorizontal: 24,
      }}
    >
      <Row justify="flex-start">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </Pressable>
      </Row>

      <View
        style={{
          alignItems: "center",
          marginTop: 24,
          marginBottom: 32,
        }}
      >
        <Logo size={72} showSubtitle={false} />
      </View>

      <AppText weight="bold" size={22} align="center">
        {t("ownerPanel")}
      </AppText>
      <AppText
        size={13}
        color={colors.mutedForeground}
        align="center"
        style={{ marginTop: 6, marginBottom: 28 }}
      >
        {t("adminHint")}
      </AppText>

      <View style={{ gap: 16 }}>
        <AppInput
          label={t("adminPassword")}
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          iconLeft="lock"
          error={error ?? undefined}
        />
        <GoldButton
          label={t("verifyOtp")}
          iconRight="arrow-right"
          onPress={handleLogin}
        />
      </View>
    </View>
  );
}
