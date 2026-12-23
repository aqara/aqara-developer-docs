import React from 'react';
import clsx from 'clsx';
import {
  NavbarSecondaryMenuFiller,
  type NavbarSecondaryMenuComponent,
  ThemeClassNames,
} from '@docusaurus/theme-common';
import {useNavbarMobileSidebar} from '@docusaurus/theme-common/internal';
import DocSidebarItems from '@theme/DocSidebarItems';
import type {Props} from '@theme/DocSidebar/Mobile';
import DocSidebarSearch, {
  DocSidebarSearchEmpty,
} from '@site/src/components/DocSidebarSearch';
import {useDocSidebarSearch} from '@site/src/components/DocSidebarSearch/context';
import {
  filterSidebarByQuery,
  normalizeSidebarSearchQuery,
} from '@site/src/components/DocSidebarSearch/filter';
import {filterSidebarForProductSectionTabs} from '@site/src/components/ProductSectionTabs/config';

const DocSidebarMobileSecondaryMenu: NavbarSecondaryMenuComponent<Props> = ({
  sidebar,
  path,
}) => {
  const mobileSidebar = useNavbarMobileSidebar();
  const {query} = useDocSidebarSearch();
  const isSearching = Boolean(normalizeSidebarSearchQuery(query));
  const items = isSearching
    ? filterSidebarByQuery(sidebar, query)
    : filterSidebarForProductSectionTabs(sidebar, path);

  return (
    <>
      <DocSidebarSearch />
      {isSearching && items.length === 0 ? (
        <DocSidebarSearchEmpty />
      ) : (
        <ul className={clsx(ThemeClassNames.docs.docSidebarMenu, 'menu__list')}>
          <DocSidebarItems
            key={isSearching ? `search:${query}` : 'browse'}
            items={items}
            activePath={path}
            onItemClick={(item) => {
              if (item.type === 'category' && item.href) {
                mobileSidebar.toggle();
              }
              if (item.type === 'link') {
                mobileSidebar.toggle();
              }
            }}
            level={1}
          />
        </ul>
      )}
    </>
  );
};

function DocSidebarMobile(props: Props) {
  return (
    <NavbarSecondaryMenuFiller
      component={DocSidebarMobileSecondaryMenu}
      props={props}
    />
  );
}

export default React.memo(DocSidebarMobile);
