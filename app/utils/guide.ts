import type Guide from "~/interfaces/models/guide.model";

export function generateGuide(guides: Guide[]): Guide[] {
  const guideMap: { [key: number]: Guide } = {};
  const guideTree: Guide[] = [];

  guides.forEach((data) => {
    guideMap[data.id] = {
      ...data,
      list: [],
      level: 1,
      padding: 0,
    };
  });

  guides.forEach((data) => {
    if (data.parent_id === null || data.id === data.parent_id) {
      guideTree.push(guideMap[data.id]!);
    } else {
      const parentMenu = guideMap[data.parent_id!];
      if (parentMenu) {
        parentMenu.list.push(guideMap[data.id]!);
      }
    }
  });

  const sortData = (dataList: Guide[]) => {
    dataList.sort((a, b) => {
      if (a.order_number !== b.order_number) {
        return b.order_number - a.order_number;
      } else {
        return b.id - a.id;
      }
    });

    dataList.forEach((data) => {
      if (data.list.length > 0) {
        sortData(data.list);
      }
    });
  };

  sortData(guideTree);

  const updatePadding = (dataList: Guide[], level = 1, parentPadding = 0) => {
    dataList.forEach((data) => {
      data.level = level;
      data.padding = parentPadding + (level > 1 ? 10 : 0);

      if (data.list.length > 0) {
        updatePadding(data.list, level + 1, data.padding);
      }
    });
  };
  updatePadding(guideTree);

  return guideTree;
}

export function generateFlatGuide(guides: Guide[]): Guide[] {
  const result = guides.flatMap((guide) => {
    const { list, ...guideInfo } = guide;
    const listItems = list.map((item) => ({
      ...item,
      parentGuideId: guide.id,
    }));
    return [guideInfo, ...listItems];
  });

  return result;
}
