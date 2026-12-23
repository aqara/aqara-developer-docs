import React, {type ReactNode} from 'react';
import {DocSidebarSearchProvider} from '@site/src/components/DocSidebarSearch/context';

export default function Root({children}: {children: ReactNode}): ReactNode {
  return <DocSidebarSearchProvider>{children}</DocSidebarSearchProvider>;
}
