interface Menu {
  id: number;
  title: string;
  url: string;
  icon: string | null;
  order_number: number;
  parent_id: number | null;
  permission_id: number | null;
  created_at: string;
  updated_at: string;
  parent_menu: Partial<Menu>;
  list: any[];
}

export interface MenuTree extends Menu {
  list: MenuTree[];
}

export function generateMenuTree(menus: Menu[]): MenuTree[] {
  const menuMap: { [key: number]: MenuTree } = {};
  const menuTree: MenuTree[] = [];

  // Initialize menuMap with menus
  menus.forEach((menu) => {
    menuMap[menu.id] = { ...menu, list: [] };
  });

  // Build the tree structure
  menus.forEach((menu) => {
    if (menu.parent_id === null) {
      // If there is no parent, it's a top-level menu
      menuTree.push(menuMap[menu.id]!);
    } else {
      // If parent exists, check and add the menu as its child
      const parentMenu = menuMap[menu.parent_id];
      if (parentMenu) {
        parentMenu.list.push(menuMap[menu.id]!);
      }
    }
  });

  return menuTree;
}
