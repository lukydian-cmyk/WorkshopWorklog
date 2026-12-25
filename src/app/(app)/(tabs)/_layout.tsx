
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64,
          paddingTop: 6,
          paddingBottom: 6
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700'
        },
        tabBarIconStyle: {
          marginBottom: 2
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Kerja',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'play-circle' : 'play-circle-outline'}
              size={24}
              color={focused ? colors.primary : colors.inkMuted}
            />
          )
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: 'Riwayat',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'time' : 'time-outline'}
              size={24}
              color={focused ? colors.primary : colors.inkMuted}
            />
          )
        }}
      />

      <Tabs.Screen
        name="comparison"
        options={{
          title: 'Bandingkan',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'bar-chart' : 'bar-chart-outline'}
              size={24}
              color={focused ? colors.primary : colors.inkMuted}
            />
          )
        }}
      />

      <Tabs.Screen
        name="master"
        options={{
          title: 'Master',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'server' : 'server-outline'}
              size={24}
              color={focused ? colors.primary : colors.inkMuted}
            />
          )
        }}
      />
    </Tabs>
  );
}
