import type { MenuItemSideBarProps } from "./props/sidebar";

type ConcreteMenuItemSideBarProps = MenuItemSideBarProps & {
  routeName?: string;
};

export type MenuItemSideBar = {
  id: string;
  title: string;
  routeName?: string;
  prefixIconClass?: string;
  isToggle: boolean;
  list?: MenuItemSideBarProps[];
};
