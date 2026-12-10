declare module "@theme/ArrayBrackets" {
  import * as React from "react";
  export const OpeningArrayBracket: React.ComponentType<any>;
  export const ClosingArrayBracket: React.ComponentType<any>;
}

declare module "@theme/DiscriminatorTabs" {
  import * as React from "react";
  const DiscriminatorTabs: React.ComponentType<any>;
  export default DiscriminatorTabs;
}

declare module "@theme/Markdown" {
  import * as React from "react";
  const Markdown: React.ComponentType<any>;
  export default Markdown;
}

declare module "@theme/SchemaItem" {
  import * as React from "react";
  const SchemaItem: React.ComponentType<any>;
  export default SchemaItem;
}

declare module "@theme/Schema" {
  import * as React from "react";
  const Schema: React.ComponentType<any>;
  export default Schema;
}

declare module "@theme/SchemaTabs" {
  import * as React from "react";
  const SchemaTabs: React.ComponentType<any>;
  export default SchemaTabs;
}

declare module "@theme/ApiExplorer/FormItem" {
  import * as React from "react";
  const FormItem: React.ComponentType<any>;
  export default FormItem;
}

declare module "@theme/ApiExplorer/FormTextInput" {
  import * as React from "react";
  const FormTextInput: React.ComponentType<any>;
  export default FormTextInput;
}

declare module "@theme/ApiExplorer/ParamOptions/slice" {
  export type Param = {
    name: string;
    in: string;
    required?: boolean;
    value?: string | string[];
    description?: string;
    schema?: {type?: string; enum?: unknown[]; items?: {enum?: unknown[]}};
  };
  export function setParam(param: Param): {type: string; payload: Param};
}

declare module "@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamArrayFormItem" {
  import * as React from "react";
  const ParamArrayFormItem: React.ComponentType<any>;
  export default ParamArrayFormItem;
}

declare module "@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamBooleanFormItem" {
  import * as React from "react";
  const ParamBooleanFormItem: React.ComponentType<any>;
  export default ParamBooleanFormItem;
}

declare module "@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamMultiSelectFormItem" {
  import * as React from "react";
  const ParamMultiSelectFormItem: React.ComponentType<any>;
  export default ParamMultiSelectFormItem;
}

declare module "@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamSelectFormItem" {
  import * as React from "react";
  const ParamSelectFormItem: React.ComponentType<any>;
  export default ParamSelectFormItem;
}

declare module "@theme/ApiExplorer/ParamOptions/ParamFormItems/ParamTextFormItem" {
  import * as React from "react";
  const ParamTextFormItem: React.ComponentType<any>;
  export default ParamTextFormItem;
}

declare module "@theme/ApiItem/hooks" {
  export function useTypedDispatch(): (action: unknown) => void;
  export function useTypedSelector<T>(selector: (state: {params: {path: any[]; query: any[]; cookie: any[]; header: any[]}}) => T): T;
}

declare module "@theme/TabItem" {
  import * as React from "react";
  const TabItem: React.ComponentType<any>;
  export default TabItem;
}
