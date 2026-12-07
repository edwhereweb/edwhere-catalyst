import React, { useCallback, useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StatusBar, View, ViewStyle } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useOAuth, useSignIn } from '@clerk/clerk-expo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { Float, IconName, Illustration } from '@/components/ui/Illustration';
import { accents } from '@/theme/themes';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

WebBrowser.maybeCompleteAuthSession();

function useWarmUpBrowser() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);
}

export default function SignInScreen() {
  useWarmUpBrowser();

  const { isLoaded, signIn, setActive } = useSignIn();
  const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const handleGoogleSignIn = useCallback(async () => {
    if (!setActive) return;

    setError('');
    setIsGoogleSubmitting(true);
    try {
      const redirectUrl = Linking.createURL('/(protected)/(tabs)', { scheme: 'edwhere' });
      const { createdSessionId, setActive: setOAuthActive } = await startOAuthFlow({
        redirectUrl,
      });

      if (createdSessionId) {
        const activeSetter = setOAuthActive ?? setActive;
        await activeSetter({ session: createdSessionId });
      }
    } catch (googleError) {
      setError(
        googleError instanceof Error
          ? googleError.message
          : 'Google sign-in could not be completed. Please try again.',
      );
    } finally {
      setIsGoogleSubmitting(false);
    }
  }, [setActive, startOAuthFlow]);

  const handleSignIn = async () => {
    if (!isLoaded) return;

    setError('');
    setIsSubmitting(true);
    try {
      const result = await signIn.create({
        identifier: email.trim(),
        password,
      });

      if (result.status !== 'complete' || !result.createdSessionId) {
        setError('Sign-in could not be completed. Check your account setup and try again.');
        return;
      }

      await setActive({ session: result.createdSessionId });
    } catch (signInError) {
      setError(
        signInError instanceof Error
          ? signInError.message
          : 'Unable to sign in. Please check your details and try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBusy = isSubmitting || isGoogleSubmitting;

  const { colors, spacing, radii } = theme;
  const chip = (icon: IconName, label: string, delay: number, position: ViewStyle) => (
    <Float delay={delay} style={{ position: 'absolute', ...position }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
          paddingHorizontal: spacing.sm + 4,
          paddingVertical: spacing.sm,
          borderRadius: radii.full,
          backgroundColor: colors.heroForeground,
        }}
      >
        <Ionicons name={icon} size={15} color={accents.red} />
        <Text variant="label" color={colors.onHighlight}>
          {label}
        </Text>
      </View>
    </Float>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: accents.red }}
    >
      <StatusBar barStyle="light-content" backgroundColor={accents.red} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: spacing.lg, paddingTop: insets.top + spacing.md, paddingBottom: spacing['2xl'], gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: radii.md,
                backgroundColor: colors.heroForeground,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                accessibilityLabel="Edwhere logo"
                source={require('../../assets/logo.png')}
                style={{ width: 32, height: 32 }}
                resizeMode="contain"
              />
            </View>
            <Text variant="h4" color={colors.heroForeground}>
              Edwhere Catalyst
            </Text>
          </View>
          <View style={{ height: 180, alignItems: 'center', justifyContent: 'center' }}>
            <Illustration icon="briefcase-outline" size={160} />
            {chip('code-slash', 'Labs', 400, { left: 0, top: 32 })}
            {chip('trophy', 'Rewards', 900, { right: 0, top: 20 })}
            {chip('flame', 'Streaks', 0, { right: spacing.sm, bottom: 16 })}
          </View>
          <Text variant="h1" accessibilityRole="header" color={colors.heroForeground}>
            {'Learn. Practise.\nGet placed.'}
          </Text>
        </View>

        <View
          style={{
            flexGrow: 1,
            gap: spacing.md,
            marginTop: -spacing.lg,
            padding: spacing.lg,
            paddingBottom: spacing.xl + insets.bottom,
            borderTopLeftRadius: radii['2xl'],
            borderTopRightRadius: radii['2xl'],
            backgroundColor: colors.card,
          }}
        >
          <View>
            <Text variant="h3">Welcome back</Text>
            <Text variant="small" color={colors.mutedForeground}>
              Sign in with your Edwhere account to continue.
            </Text>
          </View>
          <Button
            disabled={!isLoaded || isBusy}
            label="Continue with Google"
            icon="logo-google"
            loading={isGoogleSubmitting}
            onPress={handleGoogleSignIn}
            variant="outline"
          />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <View style={{ flex: 1, height: 1, backgroundColor: theme.colors.outlineVariant }} />
            <Text variant="small" color={theme.colors.mutedForeground}>
              or sign in with email
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: theme.colors.outlineVariant }} />
          </View>

          <Input
            label="Email address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!isBusy}
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="you@example.com"
            value={email}
          />
          <Input
            label="Password"
            autoCapitalize="none"
            autoComplete="password"
            editable={!isBusy}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            value={password}
          />
          {error ? (
            <Text variant="small" color={theme.colors.destructive} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}
          <Button
            disabled={!isLoaded || !email.trim() || !password || isBusy}
            label="Sign in"
            loading={isSubmitting}
            onPress={handleSignIn}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
