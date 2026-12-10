import React from 'react';
import FormTextInput from '@theme/ApiExplorer/FormTextInput';
import {setParam, type Param} from '@theme/ApiExplorer/ParamOptions/slice';
import {useTypedDispatch} from '@theme/ApiItem/hooks';
import {useFormContext} from '@site/src/theme/ApiExplorer/Request/hookForm.cjs';

export default function ParamTextFormItem({
  param,
  password = false,
}: {
  param: Param;
  password?: boolean;
}): React.ReactElement {
  const dispatch = useTypedDispatch();
  const form = useFormContext();
  const value = typeof param.value === 'string' ? param.value : '';

  return (
    <FormTextInput
      isRequired={param.required}
      paramName={param.name}
      placeholder={param.description || param.name}
      password={password}
      value={value}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
        const next =
          param.in === 'path' || param.in === 'query'
            ? event.target.value.replace(/\s/g, '%20')
            : event.target.value;
        form?.setValue(param.name, next, {shouldValidate: true});
        dispatch(setParam({...param, value: next}));
      }}
    />
  );
}
