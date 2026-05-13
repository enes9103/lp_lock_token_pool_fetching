import { LockersResponse, PoolLocksResponse, SupportedLockerOverviewResponse } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export const syncPoolLocks = async (chainId: string, poolId: string) => {
  const res = await fetch(`${API_BASE_URL}/indexer/sync`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chainId, poolId })
  });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(`Sync error (${res.status}): ${message}`);
  }

  return res.json();
};

export const fetchPoolLocks = async (chainId: string, poolId: string) => {
  const params = new URLSearchParams({ chainId, poolId });
  const res = await fetch(`${API_BASE_URL}/pools/locks?${params.toString()}`, { cache: "no-store" });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(`Snapshot error (${res.status}): ${message}`);
  }

  return (await res.json()) as PoolLocksResponse;
};

export const fetchLockers = async (chainId?: string) => {
  const params = new URLSearchParams();
  if (chainId) params.set("chainId", chainId);
  const query = params.toString();
  const path = query ? `/lockers?${query}` : "/lockers";

  const res = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(`Lockers error (${res.status}): ${message}`);
  }

  return (await res.json()) as LockersResponse;
};

export const fetchSupportedLockerOverview = async (chainId?: string, pageSize = 20, includePending = true) => {
  const params = new URLSearchParams();
  if (chainId) params.set("chainIds", chainId);
  params.set("pageSize", String(pageSize));
  params.set("includePending", String(includePending));

  const res = await fetch(`${API_BASE_URL}/supported-lockers/overview?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(`Supported lockers error (${res.status}): ${message}`);
  }

  return (await res.json()) as SupportedLockerOverviewResponse;
};
