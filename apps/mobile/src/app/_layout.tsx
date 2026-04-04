import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="coach/[id]" options={{ title: "Profil" }} />
        <Stack.Screen name="booking/[id]" options={{ title: "Rezervasyon" }} />
        <Stack.Screen name="session/[id]" options={{ title: "Seans" }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
