import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {useLocation} from '@docusaurus/router';

type DocSidebarSearchContextValue = {
  query: string;
  setQuery: (query: string) => void;
  clearQuery: () => void;
};

const DocSidebarSearchContext =
  createContext<DocSidebarSearchContextValue | null>(null);

export function DocSidebarSearchProvider({children}: {children: ReactNode}) {
  const {pathname} = useLocation();
  const [query, setQuery] = useState('');

  useEffect(() => {
    setQuery('');
  }, [pathname]);

  const value = useMemo(
    () => ({
      query,
      setQuery,
      clearQuery: () => setQuery(''),
    }),
    [query],
  );

  return (
    <DocSidebarSearchContext.Provider value={value}>
      {children}
    </DocSidebarSearchContext.Provider>
  );
}

export function useDocSidebarSearch() {
  const context = useContext(DocSidebarSearchContext);

  if (!context) {
    throw new Error('useDocSidebarSearch must be used within DocSidebarSearchProvider');
  }

  return context;
}
