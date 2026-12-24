import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useDocSidebarSearch} from './context';
import {useDocSidebarExpansion} from './expansion';
import {normalizeSidebarSearchQuery} from './filter';

import styles from './styles.module.css';

const copy = {
  en: {
    placeholder: 'Search titles',
    empty: 'No matches',
    ariaLabel: 'Search document titles',
    collapseAll: 'Collapse all',
    expandAll: 'Expand all',
  },
  zh: {
    placeholder: '搜索标题',
    empty: '没有匹配结果',
    ariaLabel: '搜索文档标题',
    collapseAll: '折叠全部',
    expandAll: '展开全部',
  },
} as const;

export function useDocSidebarSearchCopy() {
  const {
    i18n: {currentLocale},
  } = useDocusaurusContext();

  return currentLocale === 'en' ? copy.en : copy.zh;
}

function CollapseAllIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        d="M3.5 9.2 8 4.7l4.5 4.5M3.5 12.7 8 8.2l4.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExpandAllIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        d="M3.5 3.3 8 7.8l4.5-4.5M3.5 6.8 8 11.3l4.5-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DocSidebarExpansionToggle() {
  const {mode, collapseAll, expandAll} = useDocSidebarExpansion();
  const text = useDocSidebarSearchCopy();
  const expandNext = mode === 'collapsed';
  const label = expandNext ? text.expandAll : text.collapseAll;

  return (
    <button
      type="button"
      className={styles.toggle}
      title={label}
      aria-label={label}
      onClick={expandNext ? expandAll : collapseAll}>
      {expandNext ? <ExpandAllIcon /> : <CollapseAllIcon />}
    </button>
  );
}

export default function DocSidebarSearch() {
  const {query, setQuery} = useDocSidebarSearch();
  const text = useDocSidebarSearchCopy();
  const isSearching = Boolean(normalizeSidebarSearchQuery(query));

  return (
    <div className={styles.search}>
      <input
        className={styles.input}
        type="search"
        value={query}
        placeholder={text.placeholder}
        aria-label={text.ariaLabel}
        onChange={(event) => setQuery(event.target.value)}
      />
      {!isSearching && <DocSidebarExpansionToggle />}
    </div>
  );
}

export function DocSidebarSearchEmpty() {
  const text = useDocSidebarSearchCopy();

  return <p className={styles.empty}>{text.empty}</p>;
}
