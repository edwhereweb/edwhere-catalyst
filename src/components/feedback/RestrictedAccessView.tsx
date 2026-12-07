import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from '../ui/Text';
import { useRouter } from 'expo-router';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Illustration } from '@/components/ui/Illustration';

/**
 * Shown when a student navigates to the Placement module but does not have
 * a placement profile activated by their institution's admin.
 */
export function RestrictedAccessView() {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const router = useRouter();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
      }}
    >
      <Card
        style={{
          alignItems: 'center',
          padding: spacing.xl,
          gap: spacing.md,
          maxWidth: 360,
        }}
      >
        <Illustration icon="lock-closed-outline" mark="close" size={160} />

        <Text
          variant="h3"
          color={colors.foreground}
          style={{ textAlign: 'center' }}
        >
          Placement Access Required
        </Text>

        <Text
          variant="body"
          color={colors.mutedForeground}
          style={{ textAlign: 'center', lineHeight: 24 }}
        >
          You don&apos;t have placement access yet. Please contact your institution&apos;s
          administrator to enable this feature for your account.
        </Text>

        <View
          style={{
            marginTop: spacing.sm,
            padding: spacing.md,
            backgroundColor: colors.infoLight,
            borderRadius: theme.radii.lg,
            width: '100%',
          }}
        >
          <Text variant="small" color={colors.info} style={{ lineHeight: 20 }}>
            Once enabled, you&apos;ll be able to browse job listings, apply for roles, and
            track your application statuses.
          </Text>
        </View>

        <Button
          label="Back to Home"
          variant="outline"
          fullWidth
          onPress={() => router.replace('/(protected)/(tabs)' as any)}
        />
      </Card>
    </View>
  );
}
