import { ClerkProvider, ClerkLoaded, useAuth } from '@clerk/expo';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState, createContext, useContext } from 'react';
import { View, ActivityIndicator, Text, Pressable } from 'react-native';
import { tokenCache } from '../cache';
import '../i18n';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { OnboardingProvider, useOnboarding } from '../context/OnboardingContext';

// Simple Mock Auth Context for Demo Mode
const MockAuthContext = createContext({
  isLoaded: true,
  isSignedIn: true,
  userId: 'demo-user',
  signOut: () => {},
});

export const useDemoAuth = () => useContext(MockAuthContext);

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
const isPlaceholderKey = !publishableKey || publishableKey.includes('...') || publishableKey.length < 20;

const geminiApiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

if (isPlaceholderKey) {
  console.warn('VitaLens: Clerk API Key is missing or placeholders used. App will offer Demo Mode.');
}

const InitialLayout = () => {
  // Use either Clerk auth or Demo auth
  const clerkAuth = useAuth();
  const demoAuth = useDemoAuth();
  const isDemo = !publishableKey || isPlaceholderKey;
  
  const auth = isDemo ? demoAuth : clerkAuth;
  const { isLoaded, isSignedIn, userId } = auth;

  const segments = useSegments();
  const router = useRouter();
  const { isOnboarded } = useOnboarding();
  const { colors } = useTheme();

  useEffect(() => {
    if (!isLoaded) return;
    
    if (isSignedIn && isOnboarded === null) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';

    if (isSignedIn) {
      if (!isOnboarded && !inOnboarding) {
        router.replace('/onboarding');
      } else if (isOnboarded && (inAuthGroup || inOnboarding)) {
        router.replace('/');
      }
    } else if (!isSignedIn && !inAuthGroup) {
      router.replace('/(auth)/sign-in');
    }
  }, [isSignedIn, isLoaded, isOnboarded, segments, router]);

  if (!isLoaded || (isSignedIn && isOnboarded === null)) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <View style={{ marginTop: 20, alignItems: 'center' }}>
           <Text style={{ color: colors.textSecondary }}>Loading VitaLens...</Text>
        </View>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ 
      contentStyle: { backgroundColor: colors.background },
      headerShown: false, 
    }}>
      <Stack.Screen name="(home)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="onboarding" />
    </Stack>
  );
};

export default function RootLayout() {
  const [useDemoMode, setUseDemoMode] = useState(false);

  // If no key and not in demo mode, show the setup screen
  if (isPlaceholderKey && !useDemoMode) {
    return (
      <View style={{ flex: 1, backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '900', color: '#10b981', marginBottom: 10 }}>VitaLens AI</Text>
        <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 20 }}>Authentication Setup Required</Text>
        
        <View style={{ backgroundColor: '#f9fafb', padding: 15, borderRadius: 12, marginBottom: 25, width: '100%', borderWidth: 1, borderColor: '#e5e7eb' }}>
          <Text style={{ fontWeight: '600', marginBottom: 10 }}>Option 1: Paste keys in Code</Text>
          <Text style={{ fontSize: 13, color: '#4b5563', lineHeight: 18, marginBottom: 10 }}>
            Open the <Text style={{fontWeight: '700'}}>.env</Text> file in the code editor on the left and paste your keys there.
          </Text>
          
          <Text style={{ fontWeight: '600', marginBottom: 10 }}>Option 2: Use Secrets Menu</Text>
          <Text style={{ fontSize: 13, color: '#4b5563', lineHeight: 18 }}>
            1. Go to <Text style={{fontWeight: '700'}}>Settings (Gear) -> Secrets</Text>
            {"\n"}
            2. Add <Text style={{fontWeight: '700', color: '#d32f2f'}}>EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY</Text>
            {"\n"}
            3. Then click <Text style={{fontWeight: '700'}}>Restart Server</Text> in the top right.
          </Text>
        </View>

        <Pressable 
          onPress={() => setUseDemoMode(true)} 
          style={{ width: '100%', padding: 16, backgroundColor: '#10b981', borderRadius: 12, alignItems: 'center', marginBottom: 12 }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>CONTINUE IN DEMO MODE</Text>
        </Pressable>

        <Pressable 
          onPress={() => window.location.reload()} 
          style={{ width: '100%', padding: 16, backgroundColor: '#f3f4f6', borderRadius: 12, alignItems: 'center' }}
        >
          <Text style={{ color: '#374151', fontWeight: '600' }}>I added the key, Reload now</Text>
        </Pressable>

        {!geminiApiKey && (
          <Text style={{ marginTop: 20, color: '#d32f2f', fontSize: 12, textAlign: 'center' }}>
            Warning: GEMINI_API_KEY is also missing. AI features will fail.
          </Text>
        )}
      </View>
    );
  }

  // If using demo mode, wrap in Mock Provider
  if (useDemoMode || isPlaceholderKey) {
    return (
      <ThemeProvider>
        <MockAuthContext.Provider value={{ isLoaded: true, isSignedIn: true, userId: 'demo-user', signOut: () => setUseDemoMode(false) }}>
          <OnboardingProvider>
            <InitialLayout />
          </OnboardingProvider>
        </MockAuthContext.Provider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
       <ClerkProvider 
         tokenCache={tokenCache} 
         publishableKey={publishableKey!}
       >
         <ClerkLoaded>
           <OnboardingProvider>
             <InitialLayout />
           </OnboardingProvider>
         </ClerkLoaded>
      </ClerkProvider>
    </ThemeProvider>
  );
}
