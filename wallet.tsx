import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import {
  AppInput,
  AppText,
  Card,
  Empty,
  GoldButton,
  Row,
  SectionTitle,
} from "@/components/ui";

export default function CustomerWallet() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, lang, walletBalance, walletTx, topUp, applyPromo, pricing } =
    useApp();
  const [amount, setAmount] = useState("");
  const [promo, setPromo] = useState("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  const currency = lang === "ar" ? pricing.currencyAr : pricing.currency;
  const amounts = [5, 10, 20, 50];

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: 100,
      }}
      data={walletTx}
      keyExtractor={(it) => it.id}
      ListHeaderComponent={
        <>
          <AppText weight="bold" size={22} style={{ marginBottom: 16 }}>
            {t("wallet")}
          </AppText>

          <LinearGradient
            colors={["#1a1408", "#0a0a0a"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 22,
              padding: 22,
              borderWidth: 1,
              borderColor: colors.gold,
              marginBottom: 18,
            }}
          >
            <Row justify="space-between">
              <AppText size={12} color={colors.mutedForeground}>
                {t("balance")}
              </AppText>
              <Feather name="credit-card" size={18} color={colors.gold} />
            </Row>
            <AppText
              weight="bold"
              size={36}
              color={colors.gold}
              style={{ marginTop: 6 }}
            >
              {walletBalance.toFixed(2)}
              <AppText size={16} color={colors.mutedForeground}>
                {" "}
                {currency}
              </AppText>
            </AppText>
            <AppText size={11} color={colors.mutedForeground} style={{ marginTop: 6 }}>
              NASHMI Wallet • Jordan
            </AppText>
          </LinearGradient>

          <SectionTitle title={t("addBalance")} />
          <Row gap={8} style={{ marginBottom: 12, flexWrap: "wrap" }}>
            {amounts.map((n) => (
              <Pressable
                key={n}
                onPress={() => setAmount(String(n))}
                style={({ pressed }) => ({
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor:
                    amount === String(n) ? colors.gold : colors.card,
                  borderWidth: 1,
                  borderColor:
                    amount === String(n) ? colors.gold : colors.border,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <AppText
                  weight="semibold"
                  size={13}
                  color={amount === String(n) ? "#0a0a0a" : colors.foreground}
                >
                  {n} {currency}
                </AppText>
              </Pressable>
            ))}
          </Row>
          <AppInput
            label={t("topUpAmount")}
            placeholder="10"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            iconLeft="dollar-sign"
            containerStyle={{ marginBottom: 10 }}
          />
          <GoldButton
            label={t("addBalance")}
            iconLeft="plus"
            onPress={() => {
              const n = parseFloat(amount);
              if (!isFinite(n) || n <= 0) return;
              topUp(n);
              setAmount("");
            }}
            style={{ marginBottom: 18 }}
          />

          <SectionTitle title={t("promoCode")} />
          <Row gap={8} style={{ marginBottom: 18 }}>
            <View style={{ flex: 1 }}>
              <AppInput
                placeholder="NASHMI10"
                value={promo}
                onChangeText={setPromo}
                iconLeft="tag"
              />
            </View>
            <Pressable
              onPress={() => {
                const p = applyPromo(promo.trim());
                if (p) {
                  topUp(p.discountPercent / 10);
                  setPromoMsg(`✓ +${p.discountPercent / 10} ${currency}`);
                  setPromo("");
                } else {
                  setPromoMsg("✗");
                }
              }}
              style={{
                paddingHorizontal: 18,
                height: 50,
                borderRadius: 12,
                backgroundColor: colors.gold,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AppText weight="bold" color="#0a0a0a" size={13}>
                {t("apply")}
              </AppText>
            </Pressable>
          </Row>
          {promoMsg ? (
            <AppText size={12} color={colors.gold} style={{ marginBottom: 14 }}>
              {promoMsg}
            </AppText>
          ) : null}

          <SectionTitle title={t("paymentHistory")} />
        </>
      }
      ListEmptyComponent={<Empty icon="inbox" text={t("noBalance")} />}
      renderItem={({ item }) => (
        <Card padding={14} style={{ marginBottom: 8 }}>
          <Row justify="space-between">
            <Row gap={10}>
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
                <Feather
                  name={item.amount > 0 ? "arrow-down-left" : "arrow-up-right"}
                  size={16}
                  color={item.amount > 0 ? colors.success : colors.gold}
                />
              </View>
              <View>
                <AppText weight="semibold" size={13}>
                  {item.description}
                </AppText>
                <AppText size={10} color={colors.mutedForeground}>
                  {new Date(item.createdAt).toLocaleString(
                    lang === "ar" ? "ar-JO" : "en-JO",
                  )}
                </AppText>
              </View>
            </Row>
            <AppText
              weight="bold"
              size={14}
              color={item.amount > 0 ? colors.success : colors.gold}
            >
              {item.amount > 0 ? "+" : ""}
              {item.amount.toFixed(2)} {currency}
            </AppText>
          </Row>
        </Card>
      )}
    />
  );
}
