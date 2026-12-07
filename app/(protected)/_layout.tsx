import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@clerk/clerk-expo';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingView } from '@/components/feedback/LoadingView';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { useGetDashboardQuery } from '@/store/api/gamificationApi';
import { useDailyReminder } from '@/hooks/useDailyReminder';
import { UI_PREVIEW } from '@/preview';

export default function ProtectedLayout() {
  const { isLoaded, isSignedIn, signOut } = useAuth();
  // The LMS answers 403 on every Catalyst route when the student's batch has no access.
  const { error, refetch } = useGetDashboardQuery(undefined, { skip: !isSignedIn });
  useDailyReminder(Boolean(isSignedIn));

  if (!isLoaded) return <LoadingView />;
  if (!isSignedIn && !UI_PREVIEW) return <Redirect href={'/(auth)/sign-in' as any} />;

  if (error && 'status' in error && error.status === 403) {
    return (
      <Screen padded>
        <ErrorState
          message="You don't have Catalyst access yet. Ask your institution to enable it."
          onRetry={refetch}
        />
        <Button label="Sign out" variant="ghost" onPress={() => signOut()} />
      </Screen>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
