import SuperAdminDashboardScreen from '../screens/superadmin/SuperAdminDashboardScreen';
import LocationsManagementScreen from '../screens/superadmin/LocationsManagementScreen';
import TempleOnboardingScreen from '../screens/superadmin/TempleOnboardingScreen';
import NationalTargetAllocationScreen from '../screens/superadmin/NationalTargetAllocationScreen';
import CampaignsManagementScreen from '../screens/superadmin/CampaignsManagementScreen';
import MasterBookCatalogScreen from '../screens/superadmin/MasterBookCatalogScreen';
import NationalAnalyticsScreen from '../screens/superadmin/NationalAnalyticsScreen';
import BroadcastRemarksScreen from '../screens/superadmin/BroadcastRemarksScreen';

import TempleDashboardScreen from '../screens/templeadmin/TempleDashboardScreen';
import CategoryManagementScreen from '../screens/templeadmin/CategoryManagementScreen';
import TempleTargetBreakdownScreen from '../screens/templeadmin/TempleTargetBreakdownScreen';
import TempleMonitoringScreen from '../screens/templeadmin/TempleMonitoringScreen';
import TempleRemarksScreen from '../screens/templeadmin/TempleRemarksScreen';

import CategoryDashboardScreen from '../screens/categoryadmin/CategoryDashboardScreen';
import CenterManagementScreen from '../screens/categoryadmin/CenterManagementScreen';
import CenterTargetAllocationScreen from '../screens/categoryadmin/CenterTargetAllocationScreen';
import CategoryMonitoringScreen from '../screens/categoryadmin/CategoryMonitoringScreen';
import CategoryRemarksScreen from '../screens/categoryadmin/CategoryRemarksScreen';

import CenterDashboardScreen from '../screens/centerincharge/CenterDashboardScreen';
import DevoteeManagementScreen from '../screens/centerincharge/DevoteeManagementScreen';
import DevoteeTargetAllocationScreen from '../screens/centerincharge/DevoteeTargetAllocationScreen';
import CenterMonitoringScreen from '../screens/centerincharge/CenterMonitoringScreen';
import LogVerificationScreen from '../screens/centerincharge/LogVerificationScreen';
import CenterRemarksScreen from '../screens/centerincharge/CenterRemarksScreen';

import DevoteeDashboardScreen from '../screens/devotee/DevoteeDashboardScreen';
import DevoteeTargetsScreen from '../screens/devotee/DevoteeTargetsScreen';
import DevoteeMonitoringScreen from '../screens/devotee/DevoteeMonitoringScreen';
import DevoteeLeadsScreen from '../screens/devotee/DevoteeLeadsScreen';
import DevoteeRemarksScreen from '../screens/devotee/DevoteeRemarksScreen';

import SettingsScreen from '../screens/SettingsScreen';

const ROLE_CONFIG = {
  0: {
    tabs: [
      {
        name: 'SuperAdminDashboard',
        label: 'Overview',
        title: 'National Overview',
        icon: 'trending-up-outline',
        activeIcon: 'trending-up',
        component: SuperAdminDashboardScreen,
      },
      {
        name: 'NationalTargetAllocation',
        label: 'Targets',
        title: 'Target Allocation',
        icon: 'layers-outline',
        activeIcon: 'layers',
        component: NationalTargetAllocationScreen,
      },
      {
        name: 'NationalAnalytics',
        label: 'Analytics',
        title: 'National Analytics',
        icon: 'bar-chart-outline',
        activeIcon: 'bar-chart',
        component: NationalAnalyticsScreen,
      },
    ],
    extraScreens: [
      {
        routeName: 'LocationsManagement',
        title: 'Geographical Locations',
        description: 'Pan-India Territorial & Zone Setup',
        icon: 'map-outline',
        component: LocationsManagementScreen,
      },
      {
        routeName: 'TempleOnboarding',
        title: 'Temple Onboarding',
        description: 'Register & Manage ISKCON Temples',
        icon: 'business-outline',
        component: TempleOnboardingScreen,
      },
      {
        routeName: 'CampaignsManagement',
        title: 'Campaigns & Quotas',
        description: 'Manage National Sankirtan Campaigns',
        icon: 'flame-outline',
        component: CampaignsManagementScreen,
      },
      {
        routeName: 'MasterBookCatalog',
        title: 'Master Book Catalog',
        description: 'Sacred Literature Points & Categories',
        icon: 'book-outline',
        component: MasterBookCatalogScreen,
      },
      {
        routeName: 'BroadcastRemarks',
        title: 'Broadcast Remarks',
        description: 'National Circulars & Spiritual Sutras',
        icon: 'megaphone-outline',
        component: BroadcastRemarksScreen,
      },
      {
        routeName: 'Settings',
        title: 'Portal Settings',
        description: 'Profile, Hierarchy & Session Security',
        icon: 'settings-outline',
        component: SettingsScreen,
      },
    ],
  },
  1: {
    tabs: [
      {
        name: 'TempleDashboard',
        label: 'Overview',
        title: 'Temple Command Center',
        icon: 'trending-up-outline',
        activeIcon: 'trending-up',
        component: TempleDashboardScreen,
      },
      {
        name: 'CategoryManagement',
        label: 'Categories',
        title: 'Category Management',
        icon: 'grid-outline',
        activeIcon: 'grid',
        component: CategoryManagementScreen,
      },
      {
        name: 'TempleTargetBreakdown',
        label: 'Targets',
        title: 'Target Allocation',
        icon: 'layers-outline',
        activeIcon: 'layers',
        component: TempleTargetBreakdownScreen,
      },
    ],
    extraScreens: [
      {
        routeName: 'TempleMonitoring',
        title: 'Real-Time Monitoring',
        description: 'Live Temple Distribution Tracking',
        icon: 'pulse-outline',
        component: TempleMonitoringScreen,
      },
      {
        routeName: 'TempleRemarks',
        title: 'Guidance & Remarks',
        description: 'Temple Instructions & Circulars',
        icon: 'send-outline',
        component: TempleRemarksScreen,
      },
      {
        routeName: 'Settings',
        title: 'Portal Settings',
        description: 'Profile, Hierarchy & Session Security',
        icon: 'settings-outline',
        component: SettingsScreen,
      },
    ],
  },
  2: {
    tabs: [
      {
        name: 'CategoryDashboard',
        label: 'Overview',
        title: 'Category Overview',
        icon: 'trending-up-outline',
        activeIcon: 'trending-up',
        component: CategoryDashboardScreen,
      },
      {
        name: 'CenterManagement',
        label: 'Centers',
        title: 'Distribution Centers',
        icon: 'business-outline',
        activeIcon: 'business',
        component: CenterManagementScreen,
      },
      {
        name: 'CenterTargetAllocation',
        label: 'Targets',
        title: 'Target Allocation',
        icon: 'layers-outline',
        activeIcon: 'layers',
        component: CenterTargetAllocationScreen,
      },
    ],
    extraScreens: [
      {
        routeName: 'CategoryMonitoring',
        title: 'Real-Time Monitoring',
        description: 'Live Category & Center Progress',
        icon: 'pulse-outline',
        component: CategoryMonitoringScreen,
      },
      {
        routeName: 'CategoryRemarks',
        title: 'Remarks',
        description: 'Category Sutras & Guidance',
        icon: 'send-outline',
        component: CategoryRemarksScreen,
      },
      {
        routeName: 'Settings',
        title: 'Portal Settings',
        description: 'Profile, Hierarchy & Session Security',
        icon: 'settings-outline',
        component: SettingsScreen,
      },
    ],
  },
  3: {
    tabs: [
      {
        name: 'CenterDashboard',
        label: 'Overview',
        title: 'Center Command Center',
        icon: 'trending-up-outline',
        activeIcon: 'trending-up',
        component: CenterDashboardScreen,
      },
      {
        name: 'LogVerification',
        label: 'Verify Logs',
        title: 'Daily Log Verification',
        icon: 'shield-checkmark-outline',
        activeIcon: 'shield-checkmark',
        component: LogVerificationScreen,
      },
      {
        name: 'DevoteeManagement',
        label: 'Devotees',
        title: 'Devotee Directory',
        icon: 'people-outline',
        activeIcon: 'people',
        component: DevoteeManagementScreen,
      },
    ],
    extraScreens: [
      {
        routeName: 'DevoteeTargetAllocation',
        title: 'Target Allocation',
        description: 'Assign Quotas to Devotees',
        icon: 'layers-outline',
        component: DevoteeTargetAllocationScreen,
      },
      {
        routeName: 'CenterMonitoring',
        title: 'Real-Time Monitoring',
        description: 'Live Center Sankirtan Tracker',
        icon: 'pulse-outline',
        component: CenterMonitoringScreen,
      },
      {
        routeName: 'CenterRemarks',
        title: 'Daily Sutras & Remarks',
        description: 'Center Communication & Guidance',
        icon: 'send-outline',
        component: CenterRemarksScreen,
      },
      {
        routeName: 'Settings',
        title: 'Portal Settings',
        description: 'Profile, Hierarchy & Session Security',
        icon: 'settings-outline',
        component: SettingsScreen,
      },
    ],
  },
  4: {
    tabs: [
      {
        name: 'DevoteeDashboard',
        label: 'Distribution',
        title: 'My Target & Distribution',
        icon: 'book-outline',
        activeIcon: 'book',
        component: DevoteeDashboardScreen,
      },
      {
        name: 'DevoteeTargets',
        label: 'Targets',
        title: 'Target Breakdown & Quotas',
        icon: 'layers-outline',
        activeIcon: 'layers',
        component: DevoteeTargetsScreen,
      },
      {
        name: 'DevoteeLeads',
        label: 'Leads',
        title: 'Outreach Leads & Follow-up',
        icon: 'people-outline',
        activeIcon: 'people',
        component: DevoteeLeadsScreen,
      },
    ],
    extraScreens: [
      {
        routeName: 'DevoteeMonitoring',
        title: 'Live Sankirtan Tracker',
        description: 'Submission History & Verification Status',
        icon: 'pulse-outline',
        component: DevoteeMonitoringScreen,
      },
      {
        routeName: 'DevoteeRemarks',
        title: 'Sutras & Guidance',
        description: 'Messages & Instructions from Leaders',
        icon: 'send-outline',
        component: DevoteeRemarksScreen,
      },
      {
        routeName: 'Settings',
        title: 'Portal Settings',
        description: 'Profile, Hierarchy & Session Security',
        icon: 'settings-outline',
        component: SettingsScreen,
      },
    ],
  },
};

export function getRoleNavigationConfig(level) {
  return ROLE_CONFIG[Number(level)] || ROLE_CONFIG[0];
}

export function getExtraMenuItemsForLevel(level) {
  return getRoleNavigationConfig(level).extraScreens;
}

export function getAllDrawerItemsForLevel(level) {
  const config = getRoleNavigationConfig(level);
  const tabItems = config.tabs.map((tab) => ({
    routeName: tab.name,
    title: tab.title,
    icon: tab.icon,
    activeIcon: tab.activeIcon,
    tabTarget: true,
  }));
  return [...tabItems, ...config.extraScreens];
}
