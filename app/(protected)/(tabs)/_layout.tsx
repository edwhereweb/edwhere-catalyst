import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { useGetPlacementProfileQuery } from '@/store/api/placementApi';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function tabIcon(active: IconName, inactive: IconName, tint: string) {
  function TabIcon({ color, size, focused }: { color: string; size: number; focused: boolean }) {
    return (
      <View
        style={{
          width: 56,
          height: 30,
          borderRadius: 15,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: focused ? tint : 'transparent',
        }}
      >
        <Ionicons name={focused ? active : inactive} size={size} color={color} />
      </View>
    );
  }
  return TabIcon;
}

export default function TabsLayout() {
  const { theme } = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const { data: placementProfile } = useGetPlacementProfileQuery();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Floating pill, as in edwhere-mobile. It keeps its own space, so screens need no extra padding.
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          backgroundColor: colors.card,
          borderWidth: 1,
          borderTopWidth: 1,
          borderColor: colors.border,
          borderTopColor: colors.border,
          borderRadius: theme.radii.full,
          marginHorizontal: theme.spacing.md,
          marginBottom: insets.bottom + theme.spacing.sm,
          height: 68,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: { ...theme.typography.label, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon('home', 'home-outline', colors.brandLight) }} />
      <Tabs.Screen
        name="jobs"
        options={{
          title: 'Jobs',
          tabBarIcon: tabIcon('briefcase', 'briefcase-outline', colors.brandLight),
          // Placement is access-controlled, so the tab only appears for approved students.
          href: placementProfile?.isActive ? undefined : null,
        }}
      />
      <Tabs.Screen name="labs" options={{ title: 'Labs', tabBarIcon: tabIcon('terminal', 'terminal-outline', colors.brandLight) }} />
      <Tabs.Screen
        name="progress"
        options={{ title: 'Progress', tabBarIcon: tabIcon('stats-chart', 'stats-chart-outline', colors.brandLight) }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: tabIcon('person', 'person-outline', colors.brandLight) }}
      />
    </Tabs>
  );
}
