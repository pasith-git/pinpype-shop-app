import type { MenuItemSideBarProps } from "@/types/props/sidebar";
import { v4 as uuidV4 } from "uuid";

export const sidebarMenuList: MenuItemSideBarProps[] = [
  {
    id: uuidV4(),
    title: "staff",
    prefixIconClass: "fa-solid:user",
    isToggle: false,
    routeName: "/staff-management"
  },
  {
    id: uuidV4(),
    title: "department",
    prefixIconClass: "fa-solid:building",
    isToggle: false,
    list: [
      {
        id: uuidV4(),
        title: "department 1",
        prefixIconClass: "fa-solid:building",
        routeName: "department-1/management",
        isToggle: false
      },
      {
        id: uuidV4(),
        title: "department 2",
        prefixIconClass: "fa-solid:building",
        routeName: "department-2/management",
        isToggle: false
      }
    ]
  }
];
