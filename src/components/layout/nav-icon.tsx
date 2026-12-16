import {
  Activity,
  Ban,
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  Car,
  CreditCard,
  GitBranch,
  History,
  LayoutDashboard,
  LifeBuoy,
  MapPin,
  MessageSquareWarning,
  Navigation,
  PlusCircle,
  Radio,
  Settings,
  ShieldCheck,
  Siren,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import type { NavItem } from "@/config/navigation";

const ICON_MAP = {
  "layout-dashboard": LayoutDashboard,
  "building-2": Building2,
  "credit-card": CreditCard,
  "bar-chart-3": BarChart3,
  activity: Activity,
  users: Users,
  "shield-check": ShieldCheck,
  "life-buoy": LifeBuoy,
  settings: Settings,
  car: Car,
  "user-check": UserCheck,
  "calendar-clock": CalendarClock,
  "git-branch": GitBranch,
  "map-pin": MapPin,
  history: History,
  "message-square-warning": MessageSquareWarning,
  siren: Siren,
  radio: Radio,
  ban: Ban,
  navigation: Navigation,
  user: User,
  "plus-circle": PlusCircle,
  bell: Bell,
} as const;

export function NavIcon({ name, className }: { name: NavItem["icon"]; className?: string }) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}
