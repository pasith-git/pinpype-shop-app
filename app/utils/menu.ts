import type Menu from "~/app/interfaces/models/menu.model";

export function generateMenu(menus: Menu[]): Menu[] {
  const menuMap: { [key: number]: Menu } = {};
  const menuTree: Menu[] = [];

  // Initialize menuMap with menus and default padding and isToggle
  menus.forEach((menu) => {
    menuMap[menu.id] = {
      ...menu,
      list: [],
      level: 1,
      padding: 0, // Top-level menu has 0 padding
      isToggle: false, // Set isToggle to false for all menu items
    };
  });

  // Build the tree structure and increase padding for submenus
  menus.forEach((menu) => {
    if (menu.parent_id === null) {
      // If no parent, it's a top-level menu
      menuTree.push(menuMap[menu.id]!);
    } else {
      // If parent exists, add the menu as a child with +5 padding
      const parentMenu = menuMap[menu.parent_id!];
      if (parentMenu) {
        menuMap[menu.id]!.level = 2;
        menuMap[menu.id]!.padding = parentMenu.padding! + 15; // Increase padding by 5 for each level
        parentMenu.list.push(menuMap[menu.id]!);
      }
    }
  });

  const sortMenus = (menuList: Menu[]) => {
    menuList.sort((a, b) => {
      console.log(a.order_number, b.order_number);
      if (a.order_number !== b.order_number) {
        // Standard sorting if numbers are different
        return b.order_number - a.order_number;
      } else {
        return b.id - a.id;
      }
    });

    menuList.forEach((menu) => {
      if (menu.list.length > 0) {
        sortMenus(menu.list); // Sort child menus
      }
    });
  };

  sortMenus(menuTree);

  return menuTree;
}
