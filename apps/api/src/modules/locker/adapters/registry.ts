import { LockerAdapter, LockerProtocol } from "../core/types.js";
import { pinksaleV2Adapter } from "./pinksale.v2.js";
import { pinksaleV1Adapter } from "./pinksale.v1.js";
import { teamFinanceV1Adapter } from "./teamfinance.v1.js";
import { uncxV31Adapter } from "./uncx.v31.js";
import { uncxV2Adapter } from "./uncx.v2.js";
import { stubAdapters } from "./stubs.js";

const implementedAdapters: LockerAdapter[] = [
  pinksaleV2Adapter,
  pinksaleV1Adapter,
  uncxV31Adapter,
  uncxV2Adapter,
  teamFinanceV1Adapter
];
const adapters: LockerAdapter[] = [...implementedAdapters, ...stubAdapters];

type AdapterQueryOptions = {
  includeStubs?: boolean;
};

export const getAdaptersForChain = (chainId: string, protocol?: LockerProtocol, options: AdapterQueryOptions = {}) =>
  (options.includeStubs ? adapters : implementedAdapters)
    .filter((adapter) => adapter.supports(chainId))
    .filter((adapter) => (protocol ? adapter.meta.protocol === protocol : true))
    .sort((a, b) => a.meta.priority - b.meta.priority);

export const listAdapterMetaForChain = (chainId?: string) => {
  const target = chainId
    ? adapters.filter((adapter) => adapter.supports(chainId)).sort((a, b) => a.meta.priority - b.meta.priority)
    : adapters;

  return target.map((adapter) => ({
    id: adapter.meta.id,
    providerName: adapter.meta.providerName,
    protocol: adapter.meta.protocol,
    version: adapter.meta.version,
    supportedChains: adapter.meta.supportedChains,
    priority: adapter.meta.priority,
    implemented: adapter.meta.implemented,
    lockerByChain: adapter.meta.lockerByChain
  }));
};
