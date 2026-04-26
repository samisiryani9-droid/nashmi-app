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

export default function CaptainAuth() {
  const colors = useColors();
  const router = useRouter();
  const { t, registerCaptainAccount, loginCaptainAccount } = useApp();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleRegister = () => {
    setError(null);
    if (!fullName.trim()) {
      setError(t("required"));
      return;
    }
    const words = fullName.trim().split(/\s+/).filter(Boolean);
    if (words.length < 1 || words.length > 3) {
      setError(t("nameValidation"));
      return;
    }
    const cleanPhone = phone.replace(/\D/g, "").trim();
    if (!/^07[789]\d{7}$/.test(cleanPhone)) {
      setError(t("jordanPhone"));
      return;
    }
    if (!password.trim()) {
      setError(t("required"));
      return;
    }
    const result = registerCaptainAccount(fullName, cleanPhone, password);
    if (!result.success) {
      setError(result.message ?? t("invalidCredentials"));
      return;
    }
    router.replace("/captain");
  };

  const handleLogin = () => {
    setError(null);
    const cleanPhone = phone.replace(/\D/g, "").trim();
    if (!/^07[789]\d{7}$/.test(cleanPhone)) {
      setError(t("jordanPhone"));
      return;
    }
    if (!password.trim()) {
      setError(t("required"));
      return;
    }
    const result = loginCaptainAccount(cleanPhone, password);
    if (!result.success) {
      setError(result.message ?? t("invalidCredentials"));
      return;
    }
    router.replace("/captain");
  };

  const isValidPhone = /^07[789]\d{7}$/.test(phone);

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
          marginBottom: 8,
        }}
      >
        <Logo size={72} showSubtitle={false} />
      </View>

      <AppText weight="bold" size={22} align="center">
        {mode === "login" ? t("captainLogin") : t("captainRegister")}
      </AppText>
      <AppText
        size={13}
        color={colors.mutedForeground}
        align="center"
        style={{ marginTop: 6, marginBottom: 28 }}
      >
        {mode === "login" ? t("enterPhonePassword") : t("enterNamePhonePassword")}
      </AppText>

      {error ? (
        <AppText size={13} color="#ef4444" align="center" style={{ marginBottom: 12 }}>
          {error}
        </AppText>
      ) : null}

      {mode === "register" ? (
        <View style={{ gap: 16 }}>
          <AppInput
            label={t("fullName")}
            placeholder={t("enterFullName")}
            value={fullName}
            onChangeText={setFullName}
            iconLeft="user"
          />
          <AppInput
            label={t("phoneNumber")}
            placeholder="077xxxxxxxx"
            value={phone}
            onChangeText={(text) => setPhone(text.replace(/\D/g, "").slice(0, 10))}
            keyboardType="phone-pad"
            iconLeft="phone"
            maxLength={10}
            error={phone && !isValidPhone ? t("jordanPhone") : undefined}
          />
          <AppInput
            label={t("password")}
            placeholder={t("enterPassword")}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            iconLeft="lock"
          />
          <GoldButton
            label={t("registerAccount")}
            iconRight="arrow-right"
            onPress={handleRegister}
            style={{ marginTop: 8 }}
          />
          <Pressable onPress={() => { setError(null); setMode("login"); }}>
            <AppText size={13} color={colors.gold} align="center">
              {t("haveAccount")}
            </AppText>
          </Pressable>
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          <AppInput
            label={t("phoneNumber")}
            placeholder="077xxxxxxxx"
            value={phone}
            onChangeText={(text) => setPhone(text.replace(/\D/g, "").slice(0, 10))}
            keyboardType="phone-pad"
            iconLeft="phone"
            maxLength={10}
            error={phone && !isValidPhone ? t("jordanPhone") : undefined}
          />
          <AppInput
            label={t("password")}
            placeholder={t("enterPassword")}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            iconLeft="lock"
          />
          <GoldButton
            label={t("loginToAccount")}
            iconRight="check"
            onPress={handleLogin}
            style={{ marginTop: 8 }}
          />
          <Pressable onPress={() => { setError(null); setMode("register"); }}>
            <AppText size={13} color={colors.gold} align="center">
              {t("noAccount")}
            </AppText>
          </Pressable>
        </View>
      )}
    </View>
  );
}
