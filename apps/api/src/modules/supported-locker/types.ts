import { ChainId, LockerProtocol } from "../locker/types.js";

export type SupportedLockerOverviewInput = {
  chainIds?: ChainId[];
  pageSize?: number;
  includePending?: boolean;
};

export type SupportedLockerProviderOverview = {
  providerId: string;
  providerName: string;
  protocol: LockerProtocol;
  version: string;
  implemented: boolean;
  priority: number;
  locker?: `0x${string}`;
  supportsDiscovery: boolean;
  discovery?: {
    ok: boolean;
    totalPools?: string;
    range?: { start: string; end: string };
    pools?: `0x${string}`[];
    error?: string;
  };
};

export type SupportedLockerOverviewByChain = {
  chainId: ChainId;
  rpcConfigured: boolean;
  providers: SupportedLockerProviderOverview[];
};

export type SupportedLockerOverviewResult = {
  chains: SupportedLockerOverviewByChain[];
};
