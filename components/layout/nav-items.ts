import {
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  Target,
  Settings,
  Timer,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'My Tasks', href: '/tasks', icon: CheckCircle2 },
  { label: 'Goals', href: '/goals', icon: Target },
  { label: 'Focus', href: '/focus', icon: Timer },
  { label: 'Settings', href: '/settings', icon: Settings },
];
