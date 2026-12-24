import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type DocSidebarExpansionMode = 'default' | 'collapsed' | 'expanded';

type DocSidebarExpansionContextValue = {
  mode: DocSidebarExpansionMode;
  revision: number;
  collapseAll: () => void;
  expandAll: () => void;
};

const DocSidebarExpansionContext =
  createContext<DocSidebarExpansionContextValue | null>(null);

export function DocSidebarExpansionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [mode, setMode] = useState<DocSidebarExpansionMode>('default');
  const [revision, setRevision] = useState(0);

  const collapseAll = useCallback(() => {
    setMode('collapsed');
    setRevision((value) => value + 1);
  }, []);

  const expandAll = useCallback(() => {
    setMode('expanded');
    setRevision((value) => value + 1);
  }, []);

  const value = useMemo(
    () => ({
      mode,
      revision,
      collapseAll,
      expandAll,
    }),
    [mode, revision, collapseAll, expandAll],
  );

  return (
    <DocSidebarExpansionContext.Provider value={value}>
      {children}
    </DocSidebarExpansionContext.Provider>
  );
}

export function useDocSidebarExpansion() {
  const context = useContext(DocSidebarExpansionContext);

  if (!context) {
    throw new Error(
      'useDocSidebarExpansion must be used within DocSidebarExpansionProvider',
    );
  }

  return context;
}
