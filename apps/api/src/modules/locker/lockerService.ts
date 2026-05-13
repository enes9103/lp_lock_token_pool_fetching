import { getAdaptersForChain, listAdapterMetaForChain } from "./adapters/registry.js";
import { getClient } from "./rpc.js";
import { DiscoverInput, DiscoverResult, ProviderLockRead, ProviderPoolDiscovery, SyncInput, SyncResult } from "./types.js";

const DEFAULT_PAGE_SIZE = 50;

export const listLockers = (chainId?: string) => listAdapterMetaForChain(chainId);

const toProviderReadError = (
  chainId: string,
  provider: ReturnType<typeof getAdaptersForChain>[number],
  error: unknown
): ProviderLockRead => {
  let locker: `0x${string}` = "0x0000000000000000000000000000000000000000";
  try {
    locker = provider.getLockerAddress(chainId as any);
  } catch {
    // noop
  }

  return {
    providerId: provider.meta.id,
    providerName: provider.meta.providerName,
    protocol: provider.meta.protocol,
    version: provider.meta.version,
    chainId,
    locker,
    implemented: provider.meta.implemented,
    ok: false,
    error: error instanceof Error ? error.message : "adapter_read_failed"
  };
};

export const syncPoolLocks = async (input: SyncInput): Promise<SyncResult> => {
  const adapters = getAdaptersForChain(input.chainId, input.protocol, { includeStubs: false });
  if (!adapters.length) {
    throw new Error(`No supported locker adapter found for chainId=${input.chainId}`);
  }

  const client = getClient(input.chainId);
  const pageSize = input.pageSize ?? DEFAULT_PAGE_SIZE;

  const providers = await Promise.all(
    adapters.map(async (adapter) => {
      try {
        const locker = adapter.getLockerAddress(input.chainId as any);
        const read = await adapter.readLocks({
          client,
          chainId: input.chainId as any,
          poolId: input.poolId,
          pageSize
        });

        return {
          providerId: adapter.meta.id,
          providerName: adapter.meta.providerName,
          protocol: adapter.meta.protocol,
          version: adapter.meta.version,
          chainId: input.chainId,
          locker,
          implemented: adapter.meta.implemented,
          ok: true,
          totalLocks: read.totalLocks.toString(),
          range: {
            start: read.range.start.toString(),
            end: read.range.end.toString()
          },
          locks: read.locks
        } satisfies ProviderLockRead;
      } catch (error) {
        return toProviderReadError(input.chainId, adapter, error);
      }
    })
  );

  return {
    chainId: input.chainId,
    poolId: input.poolId,
    providers
  };
};

const toProviderDiscoveryError = (
  chainId: string,
  provider: ReturnType<typeof getAdaptersForChain>[number],
  error: unknown
): ProviderPoolDiscovery => {
  let locker: `0x${string}` = "0x0000000000000000000000000000000000000000";
  try {
    locker = provider.getLockerAddress(chainId as any);
  } catch {
    // noop
  }

  return {
    providerId: provider.meta.id,
    providerName: provider.meta.providerName,
    protocol: provider.meta.protocol,
    version: provider.meta.version,
    chainId,
    locker,
    implemented: provider.meta.implemented,
    ok: false,
    error: error instanceof Error ? error.message : "adapter_discovery_failed"
  };
};

export const discoverLockedPools = async (input: DiscoverInput): Promise<DiscoverResult> => {
  const adapters = getAdaptersForChain(input.chainId, input.protocol, { includeStubs: false });
  if (!adapters.length) {
    throw new Error(`No supported locker adapter found for chainId=${input.chainId}`);
  }

  const client = getClient(input.chainId);
  const pageSize = input.pageSize ?? DEFAULT_PAGE_SIZE;

  const providers = await Promise.all(
    adapters.map(async (adapter) => {
      if (!adapter.discoverPools) {
        return toProviderDiscoveryError(input.chainId, adapter, new Error("pool_discovery_not_implemented"));
      }

      try {
        const locker = adapter.getLockerAddress(input.chainId as any);
        const read = await adapter.discoverPools({
          client,
          chainId: input.chainId as any,
          pageSize
        });

        return {
          providerId: adapter.meta.id,
          providerName: adapter.meta.providerName,
          protocol: adapter.meta.protocol,
          version: adapter.meta.version,
          chainId: input.chainId,
          locker,
          implemented: adapter.meta.implemented,
          ok: true,
          totalPools: read.totalPools.toString(),
          range: { start: read.range.start.toString(), end: read.range.end.toString() },
          pools: read.pools
        } satisfies ProviderPoolDiscovery;
      } catch (error) {
        return toProviderDiscoveryError(input.chainId, adapter, error);
      }
    })
  );

  return {
    chainId: input.chainId,
    providers
  };
};

export const getPoolLockSnapshot = async (chainId: string, poolId: string) => {
  const result = await syncPoolLocks({ chainId, poolId: poolId as `0x${string}` });

  return result.providers
    .filter((p) => {
      if (!p.ok || !p.totalLocks || BigInt(p.totalLocks) === 0n) return false;
      if (!p.locks?.length) return false;
      return p.locks.some((lock) => BigInt(lock.amount) > 0n);
    })
    .map((p) => ({
      providerId: p.providerId,
      providerName: p.providerName,
      protocol: p.protocol,
      version: p.version,
      locker: p.locker,
      totalLocks: p.totalLocks,
      locks: p.locks
    }));
};
