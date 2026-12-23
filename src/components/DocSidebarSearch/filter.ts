import type {
  PropSidebar,
  PropSidebarItem,
  PropSidebarItemCategory,
} from '@docusaurus/plugin-content-docs';

function isCategory(item: PropSidebarItem): item is PropSidebarItemCategory {
  return item.type === 'category';
}

export function normalizeSidebarSearchQuery(query: string) {
  return query.trim().toLocaleLowerCase();
}

export function sidebarLabelMatchesQuery(
  label: string | undefined,
  query: string,
) {
  const normalizedQuery = normalizeSidebarSearchQuery(query);

  if (!normalizedQuery || !label) {
    return false;
  }

  return label.toLocaleLowerCase().includes(normalizedQuery);
}

function filterSidebarItemByQuery(
  item: PropSidebarItem,
  query: string,
): PropSidebarItem | null {
  if (item.type === 'link') {
    return sidebarLabelMatchesQuery(item.label, query) ? item : null;
  }

  if (!isCategory(item)) {
    return null;
  }

  if (sidebarLabelMatchesQuery(item.label, query)) {
    return {
      ...item,
      collapsed: true,
    };
  }

  const filteredItems = item.items
    .map((child) => filterSidebarItemByQuery(child, query))
    .filter(Boolean) as PropSidebarItem[];

  if (filteredItems.length === 0) {
    return null;
  }

  return {
    ...item,
    collapsed: false,
    items: filteredItems,
  };
}

export function filterSidebarByQuery(items: PropSidebar, query: string) {
  if (!normalizeSidebarSearchQuery(query)) {
    return items;
  }

  return items
    .map((item) => filterSidebarItemByQuery(item, query))
    .filter(Boolean) as PropSidebar;
}
