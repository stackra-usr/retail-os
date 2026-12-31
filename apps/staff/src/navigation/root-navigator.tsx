/**
 * Stackra file contract:
 * Purpose: the root native stack: the tab shell. Part of the hand-written navigation that gen replaces (STA-339).
 * Boundary: the stack and its screens; the pages come from `src/routes/`.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { glassHeader } from "./glass-header";
import type { RootStackParamList } from "./root-stack-param-list";
import { TabNavigator } from "./tab-navigator";

const Stack = createNativeStackNavigator<RootStackParamList>();

/** The root native stack: the tabs. */
export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={glassHeader}>
      <Stack.Screen name="Tabs" component={TabNavigator} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
