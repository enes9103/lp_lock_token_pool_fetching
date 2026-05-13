import { getAdaptersForChain } from "../locker/adapters/registry.js";
import { getClient } from "../locker/rpc.js";
import { ChainId } from "../locker/types.js";
import { SupportedLockerOverviewInput, SupportedLockerOverviewResult } from "./types.js";

const DEFAULT_PAGE_SIZE = 50;
const DEFAULT_CHAINS: ChainId[] = ["56", "1", "8453"];

export const getSupportedLockerOverview = async (
  input: SupportedLockerOverviewInput = {}
): Promise<SupportedLockerOverviewResult> => {
  const chains = input.chainIds?.length ? input.chainIds : DEFAULT_CHAINS;
  const pageSize = input.pageSize ?? DEFAULT_PAGE_SIZE;
  const includePending = input.includePending ?? true;

  const chainRows = await Promise.all(
    chains.map(async (chainId) => {
      const adapters = getAdaptersForChain(chainId, undefined, { includeStubs: true }).filter(
        (a) => includePending || a.meta.implemented
      );
      let client: ReturnType<typeof getClient> | null = null;
      let rpcConfigured = true;
      try {
        client = getClient(chainId);
      } catch {
        rpcConfigured = false;
      }

      const providers = await Promise.all(
        adapters.map(async (adapter) => {
          const base = {
            providerId: adapter.meta.id,
            providerName: adapter.meta.providerName,
            protocol: adapter.meta.protocol,
            version: adapter.meta.version,
            implemented: adapter.meta.implemented,
            priority: adapter.meta.priority,
            locker: adapter.meta.lockerByChain[chainId],
            supportsDiscovery: Boolean(adapter.discoverPools)
          };

          if (!adapter.meta.implemented) {
            return base;
          }

          if (!client) {
            return {
              ...base,
              discovery: { ok: false, error: `rpc_not_configured_for_chain_${chainId}` }
            };
          }

          if (!adapter.discoverPools) {
            return {
              ...base,
              discovery: { ok: false, error: "pool_discovery_not_implemented" }
            };
          }

          try {
            const read = await adapter.discoverPools({ client, chainId, pageSize });
            return {
              ...base,
              discovery: {
                ok: true,
                totalPools: read.totalPools.toString(),
                range: { start: read.range.start.toString(), end: read.range.end.toString() },
                pools: read.pools
              }
            };
          } catch (error) {
            return {
              ...base,
              discovery: {
                ok: false,
                error: error instanceof Error ? error.message : "adapter_discovery_failed"
              }
            };
          }
        })
      );

      return { chainId, rpcConfigured, providers };
    })
  );

  return { chains: chainRows };
};
