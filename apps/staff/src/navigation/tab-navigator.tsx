/**
 * Stackra file contract:
 * Purpose: Tab shell for Organza Staff with localized labels (@stackra/i18n) and @stackra/ui/native TabBar on web.
 * Boundary: tab stacks only; screens live in src/routes/.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import { createNativeBottomTabNavigator } from "@bottom-tabs/react-navigation";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "@stackra/i18n/react";
import { TabBar } from "@stackra/ui/native";
import { useThemeColor } from "heroui-native";
import { useState } from "react";
import { Platform, View } from "react-native";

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
import { largeTitleHeader } from "./large-title-header";
import type { SalesStackParamList } from "./sales-stack-param-list";
import type { ScanStackParamList } from "./scan-stack-param-list";
import type { SettingsStackParamList } from "./settings-stack-param-list";
import type { StockStackParamList } from "./stock-stack-param-list";
import type { TabParamList } from "./tab-param-list";

const Tab = createNativeBottomTabNavigator<TabParamList>();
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

function HomeStackScreen() {
  const t = useT();
  return (
    <HomeStack.Navigator screenOptions={largeTitleHeader}>
      <HomeStack.Screen name="Home" component={Home} options={{ title: t("staff::tabs.floor") }} />
      <HomeStack.Screen name="Item" component={Item} options={{ title: "Garment" }} />
    </HomeStack.Navigator>
  );
}

function StockStackScreen() {
  const t = useT();
  return (
    <StockStack.Navigator screenOptions={largeTitleHeader}>
      <StockStack.Screen name="Stock" component={Stock} options={{ title: t("staff::tabs.stock") }} />
      <StockStack.Screen name="Receive" component={Receive} options={{ title: t("staff::stock.receiveStock") }} />
      <StockStack.Screen name="Item" component={Item} options={{ title: "Garment" }} />
    </StockStack.Navigator>
  );
}

function ScanStackScreen() {
  const t = useT();
  return (
    <ScanStack.Navigator screenOptions={largeTitleHeader}>
      <ScanStack.Screen name="Scan" component={Scan} options={{ title: t("staff::tabs.scan") }} />
    </ScanStack.Navigator>
  );
}

function CustomersStackScreen() {
  const t = useT();
  return (
    <CustomersStack.Navigator screenOptions={largeTitleHeader}>
      <CustomersStack.Screen name="Customers" component={Customers} options={{ title: t("staff::tabs.clients") }} />
    </CustomersStack.Navigator>
  );
}

function SalesStackScreen() {
  const t = useT();
  return (
    <SalesStack.Navigator screenOptions={largeTitleHeader}>
      <SalesStack.Screen name="Sales" component={Sales} options={{ title: t("staff::tabs.sales") }} />
    </SalesStack.Navigator>
  );
}

function SettingsStackScreen() {
  const t = useT();
  return (
    <SettingsStack.Navigator screenOptions={largeTitleHeader}>
      <SettingsStack.Screen name="Settings" component={Settings} options={{ title: t("staff::tabs.settings") }} />
    </SettingsStack.Navigator>
  );
}

function WebTabNavigator() {
  const t = useT();
  const [activeTab, setActiveTab] = useState<string>("HomeTab");

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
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

/** Organza Staff tab navigator: native bottom tabs on iOS/Android, @stackra/ui/native TabBar on web. */
export function TabNavigator() {
  const t = useT();
  const [accent, muted, surface] = useThemeColor(["accent", "muted", "surface"]);

  if (Platform.OS === "web") {
    return <WebTabNavigator />;
  }

  return (
    <Tab.Navigator
      tabBarActiveTintColor={accent}
      tabBarInactiveTintColor={muted}
      tabBarStyle={{ backgroundColor: surface }}
    >
      <Tab.Screen name="HomeTab" component={HomeStackScreen} options={{ title: t("staff::tabs.floor") }} />
      <Tab.Screen name="StockTab" component={StockStackScreen} options={{ title: t("staff::tabs.stock") }} />
      <Tab.Screen name="ScanTab" component={ScanStackScreen} options={{ title: t("staff::tabs.scan") }} />
      <Tab.Screen name="CustomersTab" component={CustomersStackScreen} options={{ title: t("staff::tabs.clients") }} />
      <Tab.Screen name="SalesTab" component={SalesStackScreen} options={{ title: t("staff::tabs.sales") }} />
      <Tab.Screen name="SettingsTab" component={SettingsStackScreen} options={{ title: t("staff::tabs.settings") }} />
    </Tab.Navigator>
  );
}
