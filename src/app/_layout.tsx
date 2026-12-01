import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import LockScreen from '@/components/LockScreen';
import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { SecurityProvider, useSecurity } from '@/context/SecurityContext';

SplashScreen.preventAutoHideAsync();
//giữ màn hình logo cho tới khi Firebase biết có ai đăng nhập chưa (initializing) 
// và cài đặt Face ID đã đọc xong (loaded)

export default function RootLayout() {
  return (
    <AuthProvider>
      <SecurityProvider>
        <CartProvider>
          <FavoritesProvider>
            <StatusBar style="dark" />
            <RootNavigator />
          </FavoritesProvider>
        </CartProvider>
      </SecurityProvider>
    </AuthProvider>
  );
}

function RootNavigator() {
  const { user, initializing } = useAuth();
  const { loaded, faceIdEnabled, unlocked, setUnlocked } = useSecurity();
  const ready = !initializing && loaded;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]); // khi ready thì gọi SplashScreen.hide() để ẩn màn hình logo
  // nếu k thì app sẽ nháy qua login rồi mới nhảy vào home

  useEffect(() => {
    if (!user) setUnlocked(false);
  }, [user, setUnlocked]);

  if (!ready) return null;

  if (user && faceIdEnabled && !unlocked) {
    return <LockScreen />;
  }
  // guard={!!user}: chỉ khi đã đăng nhập mới vào được
  // guard={!user}: chỉ khi chưa đăng nhập mới thấy login và register
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.primary,
        headerTitleStyle: { color: Colors.text },
        headerShadowVisible: false,
        headerBackTitle: 'Back',
        contentStyle: { backgroundColor: Colors.background },
      }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ title: '' }} />
        <Stack.Screen name="store-map" options={{ title: 'Find the store' }} />
        <Stack.Screen name="about" options={{ title: 'About MJtea' }} />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: 'Create account' }} />
      </Stack.Protected>
    </Stack>
  );
}
