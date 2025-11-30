import {
  ChartNoAxesCombinedIcon,
  LucideIcon,
  DollarSignIcon,
  ArrowRightLeftIcon,
  BoxesIcon,
  ChartPieIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  isAdminOnly?: boolean;
  items?: NavItem[];
}

export const LEFT_SIDEBAR_MENU: NavItem[] = [
  {
    title: "Dashboard",
    url: "/",
    icon: ChartPieIcon,
  },
  {
    title: "Accounts",
    url: "/accounts",
    icon: DollarSignIcon,
  },
  {
    title: "Transactions",
    url: "/transactions",
    icon: ArrowRightLeftIcon,
  },
  {
    title: "Categories",
    url: "/categories",
    icon: BoxesIcon,
  },
];
