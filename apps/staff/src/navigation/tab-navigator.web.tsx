/**
 * Stackra file contract:
 * Purpose: Web tab shell for Organza Staff using @stackra/ui/native TabBar (avoids native-only bottom-tabs bridge on web).
 * Boundary: web tab navigation only; screens live in src/routes/.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "@stackra/i18n/react";
import { TabBar } from "@stackra/ui/native";
import { useState } from "react";
import { View } from "react-native";

import { Customers } from "#src/routes/customers/customers";
import { Home } from "#src/routes/home/home";
import { Item } from "#src/routes/item/item";
import { Receive } from "#src/routes/receive/receive";
import { Sales } from "#src/routes/sales/sales";
import { Scan } from "#src/routes/scan/scan";
import { Settings } from "#src/routes/settings/settings";
import { Stock } from "#src/routes/stock/stock";

import type { CustomersStackParamList } from "./customers-stack-param-list";
import type { HomeStackParamList } from "./home-stack-param-list";
import type { SalesStackParamList } from "./sales-stack-param-list";
import type { ScanStackParamList } from "./scan-stack-param-list";
import type { SettingsStackParamList } from "./settings-stack-param-list";
import type { StockStackParamList } from "./stock-stack-param-list";

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const StockStack = createNativeStackNavigator<StockStackParamList>();
const ScanStack = createNativeStackNavigator<ScanStackParamList>();
const CustomersStack = createNativeStackNavigator<CustomersStackParamList>();
const SalesStack = createNativeStackNavigator<SalesStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

function useT() {
  const { t } = useTranslation();
  return (k: string) => t(k as never);
}

const webHeader = { headerShown: false };

function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={webHeader}>
      <HomeStack.Screen name="Home" component={Home} />
      <HomeStack.Screen name="Item" component={Item} />
    </HomeStack.Navigator>
  );
}

function StockStackScreen() {
  return (
    <StockStack.Navigator screenOptions={webHeader}>
      <StockStack.Screen name="Stock" component={Stock} />
      <StockStack.Screen name="Receive" component={Receive} />
      <StockStack.Screen name="Item" component={Item} />
    </StockStack.Navigator>
  );
}

function ScanStackScreen() {
  return (
    <ScanStack.Navigator screenOptions={webHeader}>
      <ScanStack.Screen name="Scan" component={Scan} />
    </ScanStack.Navigator>
  );
}

function CustomersStackScreen() {
  return (
    <CustomersStack.Navigator screenOptions={webHeader}>
      <CustomersStack.Screen name="Customers" component={Customers} />
    </CustomersStack.Navigator>
  );
}

function SalesStackScreen() {
  return (
    <SalesStack.Navigator screenOptions={webHeader}>
      <SalesStack.Screen name="Sales" component={Sales} />
    </SalesStack.Navigator>
  );
}

function SettingsStackScreen() {
  return (
    <SettingsStack.Navigator screenOptions={webHeader}>
      <SettingsStack.Screen name="Settings" component={Settings} />
    </SettingsStack.Navigator>
  );
}

/** Organza Staff web tab navigator built on @stackra/ui/native TabBar. */
export function TabNavigator() {
  const t = useT();
  const [activeTab, setActiveTab] = useState<string>("HomeTab");

  return (
    <View style={{ flex: 1, minHeight: "100vh" as never, maxHeight: "100vh" as never }}>
      <View style={{ flex: 1, overflow: "hidden" }}>
        {activeTab === "HomeTab" ? <HomeStackScreen /> : null}
        {activeTab === "StockTab" ? <StockStackScreen /> : null}
        {activeTab === "ScanTab" ? <ScanStackScreen /> : null}
        {activeTab === "CustomersTab" ? <CustomersStackScreen /> : null}
        {activeTab === "SalesTab" ? <SalesStackScreen /> : null}
        {activeTab === "SettingsTab" ? <SettingsStackScreen /> : null}
      </View>
      <TabBar
        label={t("staff::brandFull")}
        items={[
          { id: "HomeTab", label: t("staff::tabs.floor"), /* oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union */ icon: "store", isCurrent: activeTab === "HomeTab", onPress: () => setActiveTab("HomeTab") },
          { id: "StockTab", label: t("staff::tabs.stock"), /* oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union */ icon: "package", isCurrent: activeTab === "StockTab", onPress: () => setActiveTab("StockTab") },
          { id: "ScanTab", label: t("staff::tabs.scan"), /* oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union */ icon: "barcode", isCurrent: activeTab === "ScanTab", onPress: () => setActiveTab("ScanTab") },
          { id: "CustomersTab", label: t("staff::tabs.clients"), /* oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union */ icon: "users", isCurrent: activeTab === "CustomersTab", onPress: () => setActiveTab("CustomersTab") },
          { id: "SettingsTab", label: t("staff::tabs.settings"), /* oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union */ icon: "settings", isCurrent: activeTab === "SettingsTab", onPress: () => setActiveTab("SettingsTab") },
        ]}
      />
    </View>
  );
}
