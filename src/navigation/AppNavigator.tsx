import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BottomTabBarButtonProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArenaScreen } from '../screens/ArenaScreen';
import { BioDexScreen } from '../screens/BioDexScreen';
import { CameraScreen } from '../screens/CameraScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { colors, fontFamilies, radii, shadows, spacing } from '../theme/tokens';
import { RootTabParamList } from '../types';

const Tab = createBottomTabNavigator<RootTabParamList>();

const CameraCenterTabButton: React.FC<BottomTabBarButtonProps> = ({
  onPress,
  onLongPress,
  accessibilityState,
  accessibilityLabel,
}) => {
  const focused = Boolean(accessibilityState?.selected);

  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      onLongPress={onLongPress ?? undefined}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? 'Open Camera Scanner'}
      style={styles.cameraTabSlot}
    >
      <View
        style={[
          styles.cameraCircle,
          focused ? styles.cameraCircleActive : styles.cameraCircleIdle,
        ]}
      >
        <Ionicons
          name={focused ? 'camera' : 'camera-outline'}
          size={26}
          color={colors.surfaceCard}
        />
      </View>
      <Text
        style={[
          styles.cameraLabel,
          { color: focused ? colors.primary : colors.outlineDeep },
        ]}
      >
        Camera
      </Text>
    </TouchableOpacity>
  );
};

export const AppNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 10);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: [
          styles.tabBar,
          {
            height: 64 + bottomPad,
            paddingBottom: bottomPad,
          },
        ],
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Home') {
            return (
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={size}
                color={color}
              />
            );
          }
          if (route.name === 'BioDex') {
            return (
              <Ionicons
                name={focused ? 'book' : 'book-outline'}
                size={size}
                color={color}
              />
            );
          }
          if (route.name === 'Arena') {
            return (
              <Ionicons
                name={focused ? 'trophy' : 'trophy-outline'}
                size={size}
                color={color}
              />
            );
          }
          return (
            <Ionicons
              name={focused ? 'camera' : 'camera-outline'}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen
        name="Camera"
        component={CameraScreen}
        options={{
          tabBarButton: (props) => <CameraCenterTabButton {...props} />,
        }}
      />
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
  tabLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  cameraTabSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -22,
  },
  cameraCircle: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.amber,
    ...shadows.floating,
  },
  cameraCircleActive: {
    backgroundColor: colors.primaryHover,
  },
  cameraCircleIdle: {
    backgroundColor: colors.primary,
  },
  cameraLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
});
