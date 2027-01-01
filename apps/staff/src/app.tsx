/**
 * Stackra file contract:
 * Purpose: Root component of Organza Staff: ContainerProvider (SDUI Renderer), I18nProvider (EN/AR RTL),
 *          IconRegistryProvider (@stackra/icons/native), DesignSystemProvider (@stackra/ui/native),
 *          ToastProvider, ConfirmationProvider, and React Navigation.
 * Boundary: composes providers and root navigator; owns no screen logic.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decisions 10 and 11); ADR 0110; ADR 0080.
 */
import { DarkTheme, DefaultTheme, NavigationContainer } from "@react-navigation/native";
import type { Container } from "@stackra/container";
import { ContainerProvider } from "@stackra/container/react";
import { Locale } from "@stackra/i18n";
import { I18nProvider } from "@stackra/i18n/react";
import { defineIconRegistry } from "@stackra/icons";
import { IconRegistryProvider } from "@stackra/icons/native";
import { Bidi, ConfirmationProvider, DesignSystemProvider, ToastProvider } from "@stackra/ui/native";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useThemeColor } from "heroui-native";
import {
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  Barcode,
  Bell,
  Camera,
  Check,
  Clock,
  Globe,
  LogOut,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  TriangleAlert,
  Users,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { useColorScheme, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { createStaffContainer } from "#src/experience/create-staff-container";
import { useStaffState } from "#src/hooks/use-staff-state";
import { isRtlLocale } from "#src/i18n/is-rtl-locale";
import { messagesFor } from "#src/i18n/messages";
import { linking } from "#src/navigation/linking";
import { RootNavigator } from "#src/navigation/root-navigator";
import { SignIn } from "#src/routes/sign-in/sign-in";

void SplashScreen.preventAutoHideAsync();

const STAFF_ICON_REGISTRY = defineIconRegistry({
  "arrow-left-right": ArrowLeftRight,
  "arrow-right": ArrowRight,
  banknote: Banknote,
  barcode: Barcode,
  bell: Bell,
  camera: Camera,
  check: Check,
  clock: Clock,
  globe: Globe,
  "log-out": LogOut,
  minus: Minus,
  package: Package,
  plus: Plus,
  "refresh-cw": RefreshCw,
  search: Search,
  settings: Settings,
  sparkles: Sparkles,
  store: Store,
  target: Target,
  "trending-up": TrendingUp,
  "triangle-alert": TriangleAlert,
  users: Users,
});

function NavigationShell() {
  const dark = useColorScheme() === "dark";
  const state = useStaffState();
  const [background, foreground, accent, border] = useThemeColor([
    "background",
    "foreground",
    "accent",
    "border",
  ]);
  const base = dark ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer
      linking={linking}
      onReady={() => void SplashScreen.hideAsync()}
      theme={{
        ...base,
        colors: {
          ...base.colors,
          background,
          card: background,
          text: foreground,
          primary: accent,
          border,
        },
      }}
    >
      {/* oxlint-disable-next-line react/style-prop-object -- Expo StatusBar style is a string, not a CSS object */}
      <StatusBar style="auto" />
      {state.session.signedIn ? <RootNavigator /> : <SignIn />}
    </NavigationContainer>
  );
}

/** Organza Staff root: DI container (SDUI) + i18n (EN/AR RTL) + @stackra/icons + @stackra/ui DesignSystemProvider + Navigation. */
export function App() {
  const [locale, setLocaleState] = useState<Locale>(Locale.En);
  const [container, setContainer] = useState<Container | null>(null);
  const messages = useMemo(() => messagesFor(locale), [locale]);
  const direction = isRtlLocale(locale) ? "rtl" : "ltr";

  useEffect(() => {
    let alive = true;
    void createStaffContainer().then((c) => {
      if (alive) setContainer(c);
    });
    return () => {
      alive = false;
    };
  }, []);

  async function handleSetLocale(next: Locale): Promise<void> {
    setLocaleState(next);
  }

  if (!container) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={{ flex: 1, backgroundColor: "#FFFFFF" }} />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ContainerProvider container={container}>
          <I18nProvider locale={locale} messages={messages} setLocale={handleSetLocale}>
            <IconRegistryProvider registry={STAFF_ICON_REGISTRY}>
              <DesignSystemProvider direction={direction}>
                <Bidi dir={direction} isBlock style={{ flex: 1 }}>
                  <ToastProvider dismissLabel="Dismiss">
                    <ConfirmationProvider>
                      <NavigationShell />
                    </ConfirmationProvider>
                  </ToastProvider>
                </Bidi>
              </DesignSystemProvider>
            </IconRegistryProvider>
          </I18nProvider>
        </ContainerProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
