import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MoreMenuScreen from '../screens/MoreMenuScreen';
import CustomDrawerContent from './CustomDrawerContent';
import { getRoleNavigationConfig } from './navigationConfig';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme/colors';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

function RoleTabs() {
  const { currentUser } = useAuth();
  const insets = useSafeAreaInsets();
  const { tabs, extraScreens } = getRoleNavigationConfig(currentUser?.level ?? 0);

  return (
    <Tab.Navigator
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: COLORS.saffron700,
        tabBarInactiveTintColor: COLORS.slate400,
        tabBarStyle: {
          backgroundColor: COLORS.card,
          borderTopColor: COLORS.amberBorder,
          borderTopWidth: 1,
          height: 74 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 6),
          paddingTop: 4,
        },
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 0,
        },
        tabBarIconStyle: {
          width: 24,
          height: 24,
          marginBottom: 2,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          lineHeight: 14,
          paddingBottom: 2,
        },
      }}
    >
      {tabs.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            tabBarLabel: tab.label,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons
                name={focused ? tab.activeIcon : tab.icon}
                size={22}
                color={color}
              />
            ),
          }}
        />
      ))}
      {/* <Tab.Screen
        name="MoreMenu"
        component={MoreMenuScreen}
        options={{
          tabBarLabel: 'Modules',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? 'apps' : 'apps-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      /> */}
      {extraScreens.map((screen) => (
        <Tab.Screen
          key={screen.routeName}
          name={screen.routeName}
          component={screen.component}
          options={{
            tabBarButton: () => null,
            tabBarItemStyle: { display: 'none', width: 0 },
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

export default function RoleNavigator() {
  return (
    <Drawer.Navigator
      initialRouteName="RoleTabs"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {
          width: 290,
          backgroundColor: COLORS.card,
        },
      }}
    >
      <Drawer.Screen name="RoleTabs" component={RoleTabs} />
    </Drawer.Navigator>
  );
}
