import React, {type ReactNode} from 'react';
import {DocSidebarSearchProvider} from '@site/src/components/DocSidebarSearch/context';
import {DocSidebarExpansionProvider} from '@site/src/components/DocSidebarSearch/expansion';

export default function Root({children}: {children: ReactNode}): ReactNode {
  return (
    <DocSidebarSearchProvider>
      <DocSidebarExpansionProvider>{children}</DocSidebarExpansionProvider>
    </DocSidebarSearchProvider>
  );
}
