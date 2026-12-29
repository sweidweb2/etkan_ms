export type PanelNavIconKey =
  | "layout-dashboard"
  | "users"
  | "book-open"
  | "calendar-days"
  | "server"
  | "library"
  | "calculator"
  | "bell"
  | "mail"
  | "send"
  | "school"
  | "presentation"
  | "package"
  | "layers"
  | "settings"
  | "reports"
  | "analytics"
  | "backup"
  | "logs"
  | "bug"
  | "sparkles"
  | "clipboard-list"
  | "clock"
  | "shield"
  | "images"
  | "folder-kanban"
  | "user-plus"
  | "user-minus";

export type PanelNavItem = {
  title: string;
  href: string;
  icon: PanelNavIconKey;
  /** Stays in the nav but does not navigate. */
  locked?: boolean;
  lockedMessage?: string;
};

export type PanelNavGroup = {
  id: string;
  label: string;
  items: PanelNavItem[];
  defaultOpen?: boolean;
};

export type PanelNavigation = {
  items?: PanelNavItem[];
  groups?: PanelNavGroup[];
};

export type PanelVariant =
  | "admin"
  | "manager"
  | "co-manager"
  | "ceo"
  | "supervisor"
  | "crm"
  | "teacher"
  | "student";

export type PanelConfig = {
  variant: PanelVariant;
  label: string;
  navigation: PanelNavigation;
};
