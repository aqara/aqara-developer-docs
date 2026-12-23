import React, {type ReactNode, useState} from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {
  useAnnouncementBar,
  useScrollPosition,
} from '@docusaurus/theme-common/internal';
import {translate} from '@docusaurus/Translate';
import DocSidebarItems from '@theme/DocSidebarItems';
import type {Props} from '@theme/DocSidebar/Desktop/Content';
import DocSidebarSearch, {
  DocSidebarSearchEmpty,
} from '@site/src/components/DocSidebarSearch';
import {useDocSidebarSearch} from '@site/src/components/DocSidebarSearch/context';
import {
  filterSidebarByQuery,
  normalizeSidebarSearchQuery,
} from '@site/src/components/DocSidebarSearch/filter';
import {filterSidebarForProductSectionTabs} from '@site/src/components/ProductSectionTabs/config';

import styles from './styles.module.css';

function useShowAnnouncementBar() {
  const {isActive} = useAnnouncementBar();
  const [showAnnouncementBar, setShowAnnouncementBar] = useState(isActive);

  useScrollPosition(
    ({scrollY}) => {
      if (isActive) {
        setShowAnnouncementBar(scrollY === 0);
      }
    },
    [isActive],
  );
  return isActive && showAnnouncementBar;
}

export default function DocSidebarDesktopContent({
  path,
  sidebar,
  className,
}: Props): ReactNode {
  const showAnnouncementBar = useShowAnnouncementBar();
  const {query} = useDocSidebarSearch();
  const isSearching = Boolean(normalizeSidebarSearchQuery(query));
  const items = isSearching
    ? filterSidebarByQuery(sidebar, query)
    : filterSidebarForProductSectionTabs(sidebar, path);

  return (
    <nav
      aria-label={translate({
        id: 'theme.docs.sidebar.navAriaLabel',
        message: 'Docs sidebar',
        description: 'The ARIA label for the sidebar navigation',
      })}
      className={clsx(
        'menu thin-scrollbar',
        styles.menu,
        showAnnouncementBar && styles.menuWithAnnouncementBar,
        className,
      )}>
      <DocSidebarSearch />
      {isSearching && items.length === 0 ? (
        <DocSidebarSearchEmpty />
      ) : (
        <ul className={clsx(ThemeClassNames.docs.docSidebarMenu, 'menu__list')}>
          <DocSidebarItems
            key={isSearching ? `search:${query}` : 'browse'}
            items={items}
            activePath={path}
            level={1}
          />
        </ul>
      )}
    </nav>
  );
}
