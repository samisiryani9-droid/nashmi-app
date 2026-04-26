import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import {
  AppInput,
  AppText,
  Card,
  GoldButton,
  Row,
  SectionTitle,
} from "@/components/ui";

export default function AdminSettings() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, pricing, setPricing, promos, addPromo, removePromo } = useApp();

  const [base, setBase] = useState(String(pricing.baseFare));
  const [perKm, setPerKm] = useState(String(pricing.perKm));
  const [perTrafficMin, setPerTrafficMin] = useState(String(pricing.perTrafficMin));
  const [extraPassenger, setExtraPassenger] = useState(
    String(pricing.extraPassengerFee),
  );
  const [passengerThreshold, setPassengerThreshold] = useState(
    String(pricing.extraPassengerThreshold),
  );
  const [minFare, setMinFare] = useState(String(pricing.minFare));

  const [promoCode, setPromoCode] = useState("");
  const [promoPct, setPromoPct] = useState("10");

  const save = () => {
    setPricing({
      ...pricing,
      baseFare: parseFloat(base) || pricing.baseFare,
      perKm: parseFloat(perKm) || pricing.perKm,
      perTrafficMin: parseFloat(perTrafficMin) || pricing.perTrafficMin,
      extraPassengerFee: parseFloat(extraPassenger) || pricing.extraPassengerFee,
      extraPassengerThreshold:
        parseInt(passengerThreshold) || pricing.extraPassengerThreshold,
      minFare: parseFloat(minFare) || pricing.minFare,
    });
    Alert.alert(t("appName"), t("saved"));
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: 100,
      }}
    >
      <AppText weight="bold" size={22} style={{ marginBottom: 18 }}>
        {t("pricingSettings")}
      </AppText>

      <SectionTitle title={t("priceFormula")} />
      <Card padding={16} style={{ marginBottom: 14 }}>
        <View style={{ gap: 12 }}>
          <AppInput
            label={t("baseFare") + " (JOD)"}
            value={base}
            onChangeText={setBase}
            keyboardType="decimal-pad"
            iconLeft="dollar-sign"
          />
          <AppInput
            label={t("perKm") + " (JOD)"}
            value={perKm}
            onChangeText={setPerKm}
            keyboardType="decimal-pad"
            iconLeft="map"
          />
          <AppInput
            label={t("perMinTraffic") + " (JOD)"}
            value={perTrafficMin}
            onChangeText={setPerTrafficMin}
            keyboardType="decimal-pad"
            iconLeft="clock"
          />
          <AppInput
            label={t("minFare") + " (JOD)"}
            value={minFare}
            onChangeText={setMinFare}
            keyboardType="decimal-pad"
            iconLeft="bookmark"
          />
          <AppInput
            label={t("passengerThreshold")}
            value={passengerThreshold}
            onChangeText={setPassengerThreshold}
            keyboardType="number-pad"
            iconLeft="users"
          />
          <AppInput
            label={t("extraPassengerFee") + " (JOD)"}
            value={extraPassenger}
            onChangeText={setExtraPassenger}
            keyboardType="decimal-pad"
            iconLeft="user-plus"
          />
        </View>
        <GoldButton
          label={t("save")}
          iconLeft="save"
          onPress={save}
          style={{ marginTop: 14 }}
        />
      </Card>

      <SectionTitle title={t("promoCodes")} />
      <Card padding={16} style={{ marginBottom: 14 }}>
        <Row gap={8} style={{ marginBottom: 12 }}>
          <View style={{ flex: 2 }}>
            <AppInput
              placeholder="NASHMI10"
              value={promoCode}
              onChangeText={(s) => setPromoCode(s.toUpperCase())}
              iconLeft="tag"
            />
          </View>
          <View style={{ flex: 1 }}>
            <AppInput
              placeholder="%"
              value={promoPct}
              onChangeText={setPromoPct}
              keyboardType="number-pad"
            />
          </View>
        </Row>
        <GoldButton
          label={t("addPromo")}
          iconLeft="plus"
          onPress={() => {
            if (!promoCode.trim()) return;
            const pct = parseInt(promoPct);
            if (!pct || pct < 1 || pct > 100) return;
            addPromo({
              code: promoCode.trim(),
              discountPercent: pct,
              active: true,
            });
            setPromoCode("");
          }}
        />
        <View style={{ marginTop: 14, gap: 8 }}>
          {promos.map((p) => (
            <Row
              key={p.id}
              justify="space-between"
              style={{
                padding: 12,
                borderRadius: 10,
                backgroundColor: colors.input,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Row gap={8}>
                <Feather name="tag" size={14} color={colors.gold} />
                <AppText weight="bold" size={13} color={colors.gold}>
                  {p.code}
                </AppText>
                <AppText size={12} color={colors.mutedForeground}>
                  −{p.discountPercent}%
                </AppText>
              </Row>
              <AppText
                size={12}
                color={colors.destructive}
                weight="semibold"
                onPress={() => removePromo(p.id)}
              >
                {t("delete")}
              </AppText>
            </Row>
          ))}
        </View>
      </Card>
    </ScrollView>
  );
}
