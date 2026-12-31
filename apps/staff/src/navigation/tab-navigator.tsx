/**
 * Stackra file contract:
 * Purpose: the tab shell, with one native stack per tab so each tab root gets its large title. Part of the
 *          hand-written navigation that gen replaces (STA-339).
 * Boundary: the tabs and their stacks; the pages come from `src/routes/`.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import { createNativeBottomTabNavigator } from "@bottom-tabs/react-navigation";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useThemeColor } from "heroui-native";

import { ChromeConfig } from "#src/config/chrome.config";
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

const Tabs = createNativeBottomTabNavigator<TabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const StockStack = createNativeStackNavigator<StockStackParamList>();
const SalesStack = createNativeStackNavigator<SalesStackParamList>();
const ScanStack = createNativeStackNavigator<ScanStackParamList>();
const CustomersStack = createNativeStackNavigator<CustomersStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();
// shortcut: a fresh instance until the shell mounts config classes (ADR 0295 decision 10, STA-339).
const chrome = new ChromeConfig();

// Each tab owns a native stack so its root gets a large title under the glass header.
function HomeTab() {
  return (
    <HomeStack.Navigator screenOptions={largeTitleHeader}>
      <HomeStack.Screen name="Home" component={Home} />
      <HomeStack.Screen
        name="Item"
        component={Item}
        options={({ route }) => ({ title: `Store ${route.params.id}` })}
      />
    </HomeStack.Navigator>
  );
}

function StockTab() {
  return (
    <StockStack.Navigator screenOptions={largeTitleHeader}>
      <StockStack.Screen name="Stock" component={Stock} />
      <StockStack.Screen name="Receive" component={Receive} options={{ title: "Receive stock" }} />
    </StockStack.Navigator>
  );
}

function SalesTab() {
  return (
    <SalesStack.Navigator screenOptions={largeTitleHeader}>
      <SalesStack.Screen name="Sales" component={Sales} />
    </SalesStack.Navigator>
  );
}

function ScanTab() {
  return (
    <ScanStack.Navigator screenOptions={largeTitleHeader}>
      <ScanStack.Screen name="Scan" component={Scan} />
    </ScanStack.Navigator>
  );
}

function CustomersTab() {
  return (
    <CustomersStack.Navigator screenOptions={largeTitleHeader}>
      <CustomersStack.Screen name="Customers" component={Customers} />
    </CustomersStack.Navigator>
  );
}

function SettingsTab() {
  return (
    <SettingsStack.Navigator screenOptions={largeTitleHeader}>
      <SettingsStack.Screen name="Settings" component={Settings} />
    </SettingsStack.Navigator>
  );
}

/** System tab bar (UITabBarController): Liquid Glass on iOS 26, Material on Android. */
export function TabNavigator() {
  const [accent] = useThemeColor(["accent"]);
  return (
    <Tabs.Navigator
      tabBarActiveTintColor={accent}
      sidebarAdaptable={chrome.tabBar.sidebarAdaptable}
    >
      <Tabs.Screen
        name="HomeTab"
        component={HomeTab}
        options={{ title: "Home", tabBarIcon: () => ({ sfSymbol: "house" }) }}
      />
      <Tabs.Screen
        name="StockTab"
        component={StockTab}
        options={{ title: "Stock", tabBarIcon: () => ({ sfSymbol: "shippingbox" }) }}
      />
      <Tabs.Screen
        name="SalesTab"
        component={SalesTab}
        options={{ title: "Sales", tabBarIcon: () => ({ sfSymbol: "receipt" }) }}
      />
      <Tabs.Screen
        name="ScanTab"
        component={ScanTab}
        options={{ title: "Scan", tabBarIcon: () => ({ sfSymbol: "barcode.viewfinder" }) }}
      />
      <Tabs.Screen
        name="CustomersTab"
        component={CustomersTab}
        options={{ title: "Customers", tabBarIcon: () => ({ sfSymbol: "person.2" }) }}
      />
      <Tabs.Screen
        name="SettingsTab"
        component={SettingsTab}
        options={{ title: "Settings", tabBarIcon: () => ({ sfSymbol: "gearshape" }) }}
      />
    </Tabs.Navigator>
  );
}
