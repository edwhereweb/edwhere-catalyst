import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Text } from '@/components/ui/Text';
import { QueryState } from '@/components/feedback/QueryState';
import { DailyCard } from '@/components/engagement/DailyCard';
import { ReadinessCard } from '@/components/engagement/ReadinessCard';
import { SquadCard } from '@/components/engagement/SquadCard';
import { TodayPlanCard } from '@/components/study/TodayPlanCard';
import { MockTestCard } from '@/components/mocktest/MockTestCard';
import { useGetDashboardQuery, useGetLeaderboardQuery } from '@/store/api/gamificationApi';
import { useGetPlacementProfileQuery } from '@/store/api/placementApi';
import { useTheme } from '@/theme/ThemeProvider';
import { formatNumber } from '@/utils/format';
import { Illustration } from '@/components/ui/Illustration';

function StreakPill({ days }: { days: number }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;

  return (
    <View
      accessibilityLabel={`${days} day streak`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        height: 32,
        paddingHorizontal: spacing.sm + 4,
        borderRadius: radii.full,
        backgroundColor: colors.streakLight,
      }}
    >
      <Ionicons name="flame" size={16} color={colors.streak} />
      <Text variant="label" color={colors.streak} style={{ letterSpacing: 0 }}>
        {days}
      </Text>
    </View>
  );
}

const SETUP_ROUTES = {
  profile: '/(protected)/edit-profile',
  resume: '/(protected)/edit-profile',
  lab: '/(protected)/(tabs)/labs',
  application: '/(protected)/placement/log-application',
} as const;

function pace(done: number, target: number) {
  const percent = (done / Math.max(1, target)) * 100;
  if (percent >= 100) return { label: 'Goal met', variant: 'success' as const };
  if (percent >= 50) return { label: 'On track', variant: 'success' as const };
  return { label: 'Behind', variant: 'destructive' as const };
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function DashboardScreen() {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useGetDashboardQuery();
  const { data: leaderboard } = useGetLeaderboardQuery('weekly');
  const { data: placementProfile } = useGetPlacementProfileQuery();
  const topThree = leaderboard?.entries.slice(0, 3) ?? [];

  return (
    <Screen scroll padded>
      <ScreenHeader
        title={data ? `${greeting()}, ${data.firstName}` : 'Dashboard'}
        subtitle="Stay disciplined, your dream job is closer every week."
        accessory={data ? <StreakPill days={data.streak} /> : undefined}
      />
      <QueryState
        isLoading={isLoading}
        isError={isError || !data}
        onRetry={refetch}
        loadingMessage="Loading your dashboard…"
        errorMessage="Could not load your dashboard."
      >
        {data ? (
          <View style={{ gap: spacing.md }}>
            <ReadinessCard readiness={data.readiness} />
            <Text variant="h3" style={{ marginTop: spacing.sm }}>Today</Text>
            <DailyCard />
            <TodayPlanCard />
            <MockTestCard />

            <Text variant="h3" style={{ marginTop: spacing.sm }}>This week</Text>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              {[
                { label: 'Applications', done: data.weeklyApplications.done, target: data.weeklyApplications.target, unit: '', color: colors.brand },
                { label: 'Skill hours', done: data.skillHours.done, target: data.skillHours.target, unit: 'h', color: colors.xp },
              ].map((m) => {
                const p = pace(m.done, m.target);
                return (
                  <Card key={m.label} style={{ flex: 1, gap: spacing.sm, padding: spacing.md }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text variant="label" color={colors.mutedForeground}>{m.label}</Text>
                      <Badge label={p.label} variant={p.variant} />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <ProgressRing value={(m.done / Math.max(1, m.target)) * 100} size={64} stroke={8} color={m.color}>
                        <Text variant="label" color={m.color}>{m.done}{m.unit}/{m.target}{m.unit}</Text>
                      </ProgressRing>
                    </View>
                  </Card>
                );
              })}
            </View>
            {placementProfile?.isActive ? (
              <Button
                label="Log an application"
                icon="add"
                variant="tonal"
                onPress={() => router.push('/(protected)/placement/log-application' as any)}
              />
            ) : null}

            <SquadCard />

            <Card tone="tinted" style={{ gap: spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text variant="h3">Leaderboard</Text>
                {data.rank ? <Badge label={`Rank #${data.rank}`} variant="info" /> : null}
              </View>
              <View style={{ gap: spacing.sm }}>
                {topThree.map((entry) => (
                  <View
                    key={entry.userId}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.md,
                      minHeight: 56,
                      paddingHorizontal: spacing.md,
                      borderRadius: radii.lg,
                      backgroundColor: colors.card,
                    }}
                  >
                    <Text variant="label" color={colors.mutedForeground} style={{ width: 16 }}>
                      {entry.rank}
                    </Text>
                    <Avatar name={entry.name} size={34} highlighted={entry.isCurrentUser} />
                    <Text variant="body" numberOfLines={1} style={{ flex: 1 }}>
                      {entry.name}
                    </Text>
                    <Text variant="label" color={colors.mutedForeground}>
                      {formatNumber(entry.points)} pts
                    </Text>
                  </View>
                ))}
              </View>
              <Button
                label="View Full Rankings"
                variant="outline"
                onPress={() => router.push('/(protected)/leaderboard' as any)}
              />
            </Card>

            <Card tone="tinted" style={{ gap: spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <Ionicons name="list" size={22} color={colors.brand} />
                  <Text variant="h3">Career Setup</Text>
                </View>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => router.push('/(protected)/tasks' as any)}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                >
                  <Text variant="label" color={colors.brand}>
                    View Tasks
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={{ gap: spacing.sm }}>
                {data.careerSetup.map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.label}, ${item.state === 'done' ? 'done' : 'not done'}`}
                    activeOpacity={0.8}
                    onPress={() => router.push(SETUP_ROUTES[item.key] as any)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.md,
                      minHeight: 56,
                      paddingHorizontal: spacing.md,
                      borderRadius: radii.lg,
                      backgroundColor: colors.card,
                    }}
                  >
                    <Ionicons
                      name={item.state === 'done' ? 'checkmark-circle' : 'ellipse-outline'}
                      size={24}
                      color={item.state === 'done' ? colors.success : colors.mutedForeground}
                    />
                    <Text
                      variant="body"
                      style={[{ flex: 1 }, item.state === 'done' ? { color: colors.mutedForeground } : null]}
                    >
                      {item.label}
                    </Text>
                    {item.state === 'now' ? (
                      <Badge label="Do now" variant="destructive" style={{ alignSelf: 'center' }} />
                    ) : null}
                    <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
                  </TouchableOpacity>
                ))}
              </View>
            </Card>

            {data.event ? (
              <Card tone="hero" accent="red" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View style={{ flex: 1, gap: spacing.xs }}>
                <Badge label="New event" variant="secondary" />
                <Text variant="h3" color={colors.heroForeground} style={{ marginTop: spacing.sm }}>
                  {data.event.title}
                </Text>
                <Text variant="small" color={colors.heroMuted}>
                  {data.event.description}
                </Text>
                </View>
                <Illustration icon="people-outline" size={88} />
              </Card>
            ) : null}
          </View>
        ) : null}
      </QueryState>
    </Screen>
  );
}
