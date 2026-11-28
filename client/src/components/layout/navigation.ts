import { ChartBar, GearSix, House, ListChecks, UserCircle } from '@phosphor-icons/react';

export const navigationItems = [
  { to: '/', labelKey: 'nav.dashboard', icon: House, end: true },
  { to: '/habits', labelKey: 'nav.habits', icon: ListChecks },
  { to: '/stats', labelKey: 'nav.stats', icon: ChartBar },
  { to: '/profile', labelKey: 'nav.profile', icon: UserCircle },
  { to: '/settings', labelKey: 'nav.settings', icon: GearSix },
];

export const sidebarNavigationItems = navigationItems.filter((item) => item.to !== '/profile');
