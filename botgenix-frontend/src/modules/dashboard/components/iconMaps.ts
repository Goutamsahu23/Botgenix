import type { ComponentType } from "react";
import {
  BarChartIcon,
  BookOpenIcon,
  BotIcon,
  CalendarIcon,
  HelpCircleIcon,
  KeyIcon,
  LayoutDashboardIcon,
  LinkIcon,
  MessageSquareIcon,
  SettingsIcon,
  ShoppingCartIcon,
  SlidersIcon,
  TimerIcon,
} from "@/lib/icons";
import type { IconProps } from "@/lib/icons";
import type {
  BotIconKey,
  SidebarIconKey,
  StatIconKey,
} from "../constants";

export const sidebarIcons: Record<
  SidebarIconKey,
  ComponentType<IconProps>
> = {
  layoutDashboard: LayoutDashboardIcon,
  bookOpen: BookOpenIcon,
  messageSquare: MessageSquareIcon,
  sliders: SlidersIcon,
  barChart: BarChartIcon,
  settings: SettingsIcon,
  helpCircle: HelpCircleIcon,
  key: KeyIcon,
};

export const statIcons: Record<StatIconKey, ComponentType<IconProps>> = {
  messageSquare: MessageSquareIcon,
  link: LinkIcon,
  timer: TimerIcon,
};

export const botIcons: Record<BotIconKey, ComponentType<IconProps>> = {
  bot: BotIcon,
  shoppingCart: ShoppingCartIcon,
  calendar: CalendarIcon,
};
