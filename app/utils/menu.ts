import type Menu from "@/interfaces/models/menu.model";

export function generateMenu(menus: Menu[]): Menu[] {
  const menuMap: { [key: number]: Menu } = {};
  const menuTree: Menu[] = [];

  menus.forEach((menu) => {
    menuMap[menu.id] = {
      ...menu,
      list: [],
      level: 1,
      padding: 0,
      isToggle: false,
    };
  });

  menus.forEach((menu) => {
    if (menu.parent_id === null || menu.id === menu.parent_id) {
      menuTree.push(menuMap[menu.id]!);
    } else {
      const parentMenu = menuMap[menu.parent_id!];
      if (parentMenu) {
        parentMenu.list.push(menuMap[menu.id]!);
      }
    }
  });

  const sortMenus = (menuList: Menu[]) => {
    menuList.sort((a, b) => {
      if (a.order_number !== b.order_number) {
        return b.order_number - a.order_number;
      } else {
        return b.id - a.id;
      }
    });

    menuList.forEach((menu) => {
      if (menu.list.length > 0) {
        sortMenus(menu.list);
      }
    });
  };

  sortMenus(menuTree);

  const updatePadding = (menuList: Menu[], level = 1, parentPadding = 0) => {
    menuList.forEach((menu) => {
      menu.level = level;
      menu.padding = parentPadding + (level > 1 ? 10 : 0);

      if (menu.list.length > 0) {
        updatePadding(menu.list, level + 1, menu.padding);
      }
    });
  };
  updatePadding(menuTree);

  return menuTree;
}

export const generateUniqueMenuItemsWithUrl = (items: Menu[]): Menu[] => {
  const seenUrls = new Set<string>();

  const result = items.filter((item) => {
    if (item.url && !seenUrls.has(item.url)) {
      seenUrls.add(item.url);
      return true;
    }
    return false;
  });

  const sortMenus = (menuList: Menu[]) => {
    menuList.sort((a, b) => {
      if (a.order_number !== b.order_number) {
        return b.order_number - a.order_number;
      } else {
        return b.id - a.id;
      }
    });
  };

  sortMenus(result);

  return result;
};
