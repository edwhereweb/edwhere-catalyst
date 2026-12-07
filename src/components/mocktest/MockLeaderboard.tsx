import React from 'react';
import { View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useGetMockLeaderboardQuery } from '@/store/api/mockTestApi';
import { useTheme } from '@/theme/ThemeProvider';
import type { MockLeaderboardEntry } from '@/types/mockTest';

function Row({ entry }: { entry: MockLeaderboardEntry }) {
  const { colors, spacing } = useTheme().theme;
  const color = entry.isCurrentUser ? colors.primary : colors.foreground;
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <Text variant="small" color={color} style={{ width: 32 }}>
        #{entry.rank}
      </Text>
      <Text variant="small" color={color} numberOfLines={1} style={{ flex: 1 }}>
        {entry.name}
        {entry.isCurrentUser ? ' (you)' : ''}
      </Text>
      <Text variant="small" color={color}>
        {entry.score}/{entry.total} · {entry.percent}%
      </Text>
    </View>
  );
}

/** Everyone who took this test, by best MCQ result. A failed or empty load just hides it. */
export function MockLeaderboard({ testId }: { testId: string }) {
  const { colors, spacing } = useTheme().theme;
  const { data } = useGetMockLeaderboardQuery(testId, { refetchOnMountOrArgChange: true });
  if (!data?.participants) return null;
  const mine = data.me ?? data.entries.find((e) => e.isCurrentUser);

  return (
    <Card style={{ gap: spacing.sm }}>
      <Text variant="h4">Leaderboard</Text>
      <Text variant="label" color={colors.mutedForeground}>
        {mine ? `You are #${mine.rank} of ` : ''}
        {data.participants} {data.participants === 1 ? 'student' : 'students'}
      </Text>
      {data.entries.map((e) => (
        <Row key={e.rank} entry={e} />
      ))}
      {data.me ? <Row entry={data.me} /> : null}
    </Card>
  );
}
