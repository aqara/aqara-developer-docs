import React, {useEffect, useRef, useState, type ReactNode} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import FormItem from '@theme/ApiExplorer/FormItem';
import {setParam} from '@theme/ApiExplorer/ParamOptions/slice';
import type {Param} from '@theme/ApiExplorer/ParamOptions/slice';
import {useTypedDispatch} from '@theme/ApiItem/hooks';
import {useFormContext} from '@site/src/theme/ApiExplorer/Request/hookForm.cjs';

import CloseEyeIcon from '@site/src/icons/CloseEye.svg';
import OpenEyeIcon from '@site/src/icons/OpenEye.svg';

import styles from './fields.module.css';
import {createAiotSign, randomNonce} from './sign';

const STORAGE_KEY = 'aqara.aiot.explorer';

type StoredCreds = {
  Appid?: string;
  Keyid?: string;
  Accesstoken?: string;
  AppKey?: string;
};

function readCreds(): StoredCreds {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as StoredCreds;
  } catch {
    return {};
  }
}

function writeCreds(creds: StoredCreds) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(creds));
}

function headerValue(params: Param[], name: string): string {
  const param = params.find((item) => item.name === name);
  return typeof param?.value === 'string' ? param.value : '';
}

export function isAiotApiDoc(docId: string): boolean {
  return docId.includes('aiot-api');
}

type AiotRefreshName = 'Nonce' | 'Time' | 'Sign';

type AiotExplorerApi = {
  refresh: (name: AiotRefreshName) => void;
  appKey: string;
  setAppKey: (value: string) => void;
  appKeyHint: string;
};

const AiotExplorerContext = React.createContext<AiotExplorerApi | null>(null);

export function useAiotRefresh(name: string): (() => void) | undefined {
  const api = React.useContext(AiotExplorerContext);
  if (!api || (name !== 'Nonce' && name !== 'Time' && name !== 'Sign')) return undefined;
  return () => api.refresh(name);
}

export function useInAiotExplorer(): boolean {
  return React.useContext(AiotExplorerContext) !== null;
}

export function SecretVisibilityButton({
  shown,
  onToggle,
}: {
  shown: boolean;
  onToggle: () => void;
}): React.ReactElement {
  const {i18n} = useDocusaurusContext();
  const zh = i18n.currentLocale === 'zh';
  const Icon = shown ? CloseEyeIcon : OpenEyeIcon;
  return (
    <button
      type="button"
      className={styles.eye}
      aria-label={shown ? (zh ? '隐藏内容' : 'Hide value') : zh ? '显示内容' : 'Show value'}
      onClick={onToggle}
    >
      <Icon aria-hidden="true" focusable="false" />
    </button>
  );
}

export function AiotExplorerScope({
  enabled,
  headerParams,
  children,
}: {
  enabled: boolean;
  headerParams: Param[];
  children: ReactNode;
}): React.ReactElement {
  if (!enabled) return <>{children}</>;
  return <AiotExplorerProvider headerParams={headerParams}>{children}</AiotExplorerProvider>;
}

function AiotExplorerProvider({
  headerParams,
  children,
}: {
  headerParams: Param[];
  children: ReactNode;
}): React.ReactElement {
  const {i18n} = useDocusaurusContext();
  const dispatch = useTypedDispatch();
  const form = useFormContext();
  const [appKey, setAppKey] = useState('');
  const [seeded, setSeeded] = useState(false);
  const lastDeps = useRef('');

  const applyHeader = (name: string, value: string) => {
    const param = headerParams.find((item) => item.name === name);
    form?.setValue(name, value, {shouldValidate: true});
    if (!param || param.value === value) return;
    dispatch(setParam({...param, value}));
  };

  useEffect(() => {
    if (seeded || headerParams.length === 0) return;
    const stored = readCreds();
    if (stored.Appid) applyHeader('Appid', stored.Appid);
    if (stored.Keyid) applyHeader('Keyid', stored.Keyid);
    if (stored.Accesstoken) applyHeader('Accesstoken', stored.Accesstoken);
    applyHeader('Nonce', randomNonce());
    applyHeader('Time', String(Date.now()));
    if (stored.AppKey) setAppKey(stored.AppKey);
    setSeeded(true);
    // Seed once per explorer mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seeded, headerParams]);

  const appId = headerValue(headerParams, 'Appid');
  const keyId = headerValue(headerParams, 'Keyid');
  const nonce = headerValue(headerParams, 'Nonce');
  const time = headerValue(headerParams, 'Time');
  const accessToken = headerValue(headerParams, 'Accesstoken');
  const sign = headerValue(headerParams, 'Sign');

  useEffect(() => {
    if (!seeded) return;
    writeCreds({Appid: appId, Keyid: keyId, Accesstoken: accessToken, AppKey: appKey});
  }, [seeded, appId, keyId, accessToken, appKey]);

  const refresh = (name: AiotRefreshName) => {
    if (name === 'Nonce') {
      applyHeader('Nonce', randomNonce());
      return;
    }
    if (name === 'Time') {
      applyHeader('Time', String(Date.now()));
      return;
    }
    if (!appId || !keyId || !nonce || !time || !appKey) return;
    const deps = [accessToken, appId, keyId, nonce, time, appKey].join('\0');
    lastDeps.current = deps;
    applyHeader('Sign', createAiotSign({accessToken, appId, keyId, nonce, time, appKey}));
  };

  useEffect(() => {
    if (!seeded || !appId || !keyId || !nonce || !time || !appKey) return;
    const deps = [accessToken, appId, keyId, nonce, time, appKey].join('\0');
    if (deps === lastDeps.current && sign && sign !== createAiotSign({
      accessToken,
      appId,
      keyId,
      nonce,
      time,
      appKey,
    })) {
      return;
    }
    lastDeps.current = deps;
    const next = createAiotSign({accessToken, appId, keyId, nonce, time, appKey});
    if (next !== sign) applyHeader('Sign', next);
    // applyHeader identity changes every render; values above are the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seeded, accessToken, appId, keyId, nonce, time, appKey, sign]);

  const appKeyHint =
    i18n.currentLocale === 'zh'
      ? '仅用于计算 Sign，不会随请求发送'
      : 'Used only to calculate Sign. Not sent with the request.';

  return (
    <AiotExplorerContext.Provider value={{refresh, appKey, setAppKey, appKeyHint}}>
      {children}
    </AiotExplorerContext.Provider>
  );
}

export function AiotAppKeyField(): React.ReactElement | null {
  const api = React.useContext(AiotExplorerContext);
  const [shown, setShown] = useState(false);
  if (!api) return null;
  return (
    <FormItem label="AppKey" type="sign">
      <div className={styles.secret}>
        <input
          className="openapi-explorer__form-item-input"
          type={shown ? 'text' : 'password'}
          autoComplete="off"
          placeholder={api.appKeyHint}
          title={api.appKeyHint}
          value={api.appKey}
          onChange={(event) => api.setAppKey(event.target.value)}
        />
        <SecretVisibilityButton shown={shown} onToggle={() => setShown((current) => !current)} />
      </div>
    </FormItem>
  );
}
