import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useDocSidebarSearch} from './context';

import styles from './styles.module.css';

const copy = {
  en: {
    placeholder: 'Search titles',
    empty: 'No matches',
    ariaLabel: 'Search document titles',
  },
  zh: {
    placeholder: '搜索标题',
    empty: '没有匹配结果',
    ariaLabel: '搜索文档标题',
  },
} as const;

export function useDocSidebarSearchCopy() {
  const {
    i18n: {currentLocale},
  } = useDocusaurusContext();

  return currentLocale === 'en' ? copy.en : copy.zh;
}

export default function DocSidebarSearch() {
  const {query, setQuery} = useDocSidebarSearch();
  const text = useDocSidebarSearchCopy();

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
    </div>
  );
}

export function DocSidebarSearchEmpty() {
  const text = useDocSidebarSearchCopy();

  return <p className={styles.empty}>{text.empty}</p>;
}
