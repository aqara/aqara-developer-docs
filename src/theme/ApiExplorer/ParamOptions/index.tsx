import React, {useState} from 'react';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import FormItem from '@theme/ApiExplorer/FormItem';
import ParamArrayFormItem from '@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamArrayFormItem';
import ParamBooleanFormItem from '@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamBooleanFormItem';
import ParamMultiSelectFormItem from '@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamMultiSelectFormItem';
import ParamSelectFormItem from '@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamSelectFormItem';
import ParamTextFormItem from '@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamTextFormItem';
import type {Param} from '@theme/ApiExplorer/ParamOptions/slice';
import {useTypedSelector} from '@theme/ApiItem/hooks';
import {
  AiotAppKeyField,
  AiotExplorerScope,
  isAiotApiDoc,
  SecretVisibilityButton,
  useAiotRefresh,
  useInAiotExplorer,
} from '@site/src/components/AiotExplorer/AiotParamAssist';
import styles from '@site/src/components/AiotExplorer/fields.module.css';

function ParamOption({param}: {param: Param}): React.ReactElement {
  if (param.schema?.type === 'array' && param.schema.items?.enum) {
    return <ParamMultiSelectFormItem param={param} />;
  }
  if (param.schema?.type === 'array') {
    return <ParamArrayFormItem param={param} />;
  }
  if (param.schema?.enum) {
    return <ParamSelectFormItem param={param} />;
  }
  if (param.schema?.type === 'boolean') {
    return <ParamBooleanFormItem param={param} />;
  }
  return <ParamTextFormItem param={param} />;
}

function ParamOptionWrapper({param}: {param: Param}): React.ReactElement {
  const refresh = useAiotRefresh(param.name);
  const inAiot = useInAiotExplorer();
  const [shown, setShown] = useState(false);
  const {i18n} = useDocusaurusContext();
  const refreshLabel = i18n.currentLocale === 'zh' ? '刷新' : 'Refresh';
  const mask = inAiot && param.in === 'header' && param.name === 'Accesstoken';

  return (
    <FormItem label={param.name} type={param.in} required={param.required}>
      {mask ? (
        <div className={styles.secret}>
          <ParamTextFormItem param={param} password={!shown} />
          <SecretVisibilityButton shown={shown} onToggle={() => setShown((current) => !current)} />
        </div>
      ) : refresh ? (
        <div className={styles.row}>
          <div className={styles.input}>
            <ParamOption param={param} />
          </div>
          <button type="button" className={styles.refresh} onClick={refresh}>
            {refreshLabel}
          </button>
        </div>
      ) : (
        <ParamOption param={param} />
      )}
    </FormItem>
  );
}

export default function ParamOptions(): React.ReactElement {
  const [showOptional, setShowOptional] = useState(false);
  const {metadata} = useDoc();
  const aiot = isAiotApiDoc(metadata.id);

  const pathParams = useTypedSelector((state) => state.params.path);
  const queryParams = useTypedSelector((state) => state.params.query);
  const cookieParams = useTypedSelector((state) => state.params.cookie);
  const headerParams = useTypedSelector((state) => state.params.header);

  const allParams = [...pathParams, ...queryParams, ...cookieParams, ...headerParams];
  const requiredParams = allParams.filter((param) => param.required);
  const optionalParams = allParams.filter((param) => !param.required);
  const signParam = aiot ? requiredParams.find((param) => param.name === 'Sign' && param.in === 'header') : undefined;
  const leadingRequired = signParam
    ? requiredParams.filter((param) => param !== signParam)
    : requiredParams;

  return (
    <AiotExplorerScope enabled={aiot} headerParams={headerParams}>
      {leadingRequired.map((param) => (
        <ParamOptionWrapper key={`${param.in}-${param.name}`} param={param} />
      ))}
      <AiotAppKeyField />
      {signParam && <ParamOptionWrapper param={signParam} />}

      {optionalParams.length > 0 && (
        <>
          <button
            type="button"
            className="openapi-explorer__show-more-btn"
            onClick={() => setShowOptional((prev) => !prev)}
          >
            <span style={{width: '1.5em', display: 'inline-block', textAlign: 'center'}}>
              <span className={showOptional ? 'openapi-explorer__plus-btn--expanded' : 'openapi-explorer__plus-btn'}>
                <div>
                  <svg style={{fill: 'currentColor', width: '10px', height: '10px'}} height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 7h6a1 1 0 0 1 0 2H9v6a1 1 0 0 1-2 0V9H1a1 1 0 1 1 0-2h6V1a1 1 0 1 1 2 0z" fillRule="evenodd" />
                  </svg>
                </div>
              </span>
            </span>
            {showOptional ? 'Hide optional parameters' : 'Show optional parameters'}
          </button>
          <div className={showOptional ? 'openapi-explorer__show-options' : 'openapi-explorer__hide-options'}>
            {optionalParams.map((param) => (
              <ParamOptionWrapper key={`${param.in}-${param.name}`} param={param} />
            ))}
          </div>
        </>
      )}
    </AiotExplorerScope>
  );
}
