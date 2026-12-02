import React from 'react';
import PortalScreenShell, { ActionCard } from './common/PortalScreenShell';
import { getExtraMenuItemsForLevel } from '../navigation/navigationConfig';
import { useAuth } from '../context/AuthContext';

export default function MoreMenuScreen({ navigation }) {
  const { currentUser } = useAuth();
  const level = Number(currentUser?.level ?? 0);
  const items = getExtraMenuItemsForLevel(level);

  return (
    <PortalScreenShell
      title="All Modules"
      subtitle="Navigate across your authorized portal screens"
    >
      {items.map((item) => (
        <ActionCard
          key={item.routeName}
          icon={item.icon}
          title={item.title}
          description={item.description}
          onPress={() => navigation.navigate(item.routeName)}
        />
      ))}
    </PortalScreenShell>
  );
}
