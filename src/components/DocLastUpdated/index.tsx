import React, {type ReactNode, useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import {usePluginData} from '@docusaurus/useGlobalData';

import styles from './styles.module.css';

type LastUpdatedData = {
  timestamps?: Record<string, number>;
};

function formatToMinute(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function CalendarIcon(): ReactNode {
  return (
    <svg aria-hidden="true" height="14" viewBox="0 0 24 24" width="14">
      <rect
        fill="none"
        height="16"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
        width="18"
        x="3"
        y="5"
      />
      <path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export default function DocLastUpdated(): ReactNode {
  const {metadata} = useDoc();
  const {timestamps} = usePluginData('aqara-doc-last-updated') as LastUpdatedData;
  const timestamp = timestamps?.[metadata.source];
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!timestamp || typeof document === 'undefined') {
      setHost(null);
      return undefined;
    }

    const heading = document.querySelector(
      'article .theme-doc-markdown h1, article .openapi__heading, article h1',
    );
    if (!(heading instanceof HTMLElement)) {
      setHost(null);
      return undefined;
    }

    const node = document.createElement('div');
    node.className = 'doc-last-updated-host';
    heading.insertAdjacentElement('afterend', node);
    setHost(node);

    return () => {
      setHost(null);
      node.remove();
    };
  }, [metadata.permalink, metadata.source, timestamp]);

  if (!timestamp || !host) {
    return null;
  }

  const formatted = formatToMinute(timestamp);
  const label = metadata.permalink.startsWith('/zh/')
    ? `最近更新 ${formatted}`
    : `Last updated ${formatted}`;

  return createPortal(
    <div className={styles.row}>
      <CalendarIcon />
      <time aria-label={label} dateTime={new Date(timestamp).toISOString()}>
        {formatted}
      </time>
    </div>,
    host,
  );
}
