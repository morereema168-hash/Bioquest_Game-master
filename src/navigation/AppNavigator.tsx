import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArenaScreen } from '../screens/ArenaScreen';
import { BioDexScreen } from '../screens/BioDexScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { colors, fontFamilies, radii, shadows, spacing } from '../theme/tokens';
import { RootTabParamList } from '../types';

const Tab = createBottomTabNavigator<RootTabParamList>();

export const AppNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 10);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIconStyle: styles.tabIconWrapper,
        tabBarStyle: [
          styles.tabBar,
          {
            height: 66 + bottomPad,
            paddingBottom: bottomPad,
          },
        ],
        tabBarIcon: ({ focused, color }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'BioDex') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Arena') {
            iconName = focused ? 'trophy' : 'trophy-outline';
          }

          return (
            <View style={[styles.iconPill, focused && styles.iconPillActive]}>
              <Ionicons name={iconName} size={22} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="BioDex" component={BioDexScreen} />
      <Tab.Screen name="Arena" component={ArenaScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surfaceCard,
    borderTopWidth: 1.5,
    borderTopColor: colors.outline,
    paddingTop: spacing.xs,
    ...shadows.floating,
  },
  tabIconWrapper: {
    width: 44,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  tabLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  iconPill: {
    width: 44,
    height: 30,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconPillActive: {
    backgroundColor: colors.surface,
  },
});
