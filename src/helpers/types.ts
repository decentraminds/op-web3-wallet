import { DDO } from "@oceanprotocol/squid";

export interface IWalletOptions {
  portisEnabled?: boolean;
  portisAppId?: string;
  torusEnabled?: boolean;
}

export interface IOPSettings {
  nodeUri: string;
  aquariusUri: string;
  brizoUri: string;
  brizoAddress: string;
  secretStoreUri: string;
  verbose: boolean;
}

export interface OceanOptions {
  enabled: boolean;
  settings: IOPSettings;
  faucetURI?: string;
}

export interface IChainData {
  name: string;
  short_name: string;
  chain: string;
  network: string;
  chain_id: number;
  network_id: number;
  marketplace_network: boolean;
  rpc_url: string;
  subgraph_graphql_endpoint?: string;
}

export interface AquariusSearchQuery {
  text?: string;
  offset?: number;
  page?: number;
  query: { [property: string]: string | number | string[] | number[] };
  sort?: { [jsonPath: string]: number };
}

export interface AquariusQueryResult {
  results: Array<DDO>;
  page: number;
  totalPages: number;
  totalResults: number;
}

export interface IProviderInfo {
  name: string;
  type: string;
  logo: string;
  check: string;
  styled: {
    [prop: string]: any;
  };
}

export interface IProviderOptions {
  [providerName: string]: {
    package: any;
    options: any;
  };
}

export interface IToolInfo {
  name: string;
  description: string;
  logo: string;
}

export type SimpleFunction = (input?: any) => void;

export interface IEventCallback {
  event: string;
  callback: (result: any) => void;
}

export interface IInjectedProvidersMap {
  injectedAvailable: boolean;
  [isProviderName: string]: boolean;
}

export interface IProviderCallback {
  name: string | null;
  onClick: () => Promise<void>;
}
