"use client";

import { FormEvent, useState } from "react";
import { fetchPoolLocks, syncPoolLocks } from "../lib/api";
import { PoolLocksResponse } from "../lib/types";

export function PoolLockChecker() {
  const [chainId, setChainId] = useState("56");
  const [poolId, setPoolId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncInfo, setSyncInfo] = useState<Record<string, unknown> | null>(null);
  const [data, setData] = useState<PoolLocksResponse | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const sync = await syncPoolLocks(chainId.trim(), poolId.trim());
      const snapshot = await fetchPoolLocks(chainId.trim(), poolId.trim());
      setSyncInfo(sync);
      setData(snapshot);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch pool lock data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel">
      <h1>LP Lock Pool Checker (Own Indexer)</h1>
      <p>Chain RPC uzerinden locker transfer loglarini indexleyip DB snapshot gosterir.</p>

      <form onSubmit={onSubmit} className="form">
        <label>
          Chain ID
          <input value={chainId} onChange={(e) => setChainId(e.target.value)} placeholder="56" required />
        </label>

        <label>
          Pool (LP Token) Address
          <input value={poolId} onChange={(e) => setPoolId(e.target.value)} placeholder="0x..." required />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Indexing..." : "Sync + Show Snapshot"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {syncInfo && (
        <div className="results">
          <h2>Sync Result</h2>
          <pre>{JSON.stringify(syncInfo, null, 2)}</pre>
        </div>
      )}

      {data && (
        <div className="results">
          <h2>Snapshot</h2>
          {!data.snapshot.length && <p>No active locks found for this pool on selected providers.</p>}
          {data.snapshot.map((row) => (
            <article key={`${row.providerId}-${row.locker}`} className="card">
              <p>Provider: <code>{row.providerName}</code> ({row.protocol} {row.version})</p>
              <p>Provider ID: <code>{row.providerId}</code></p>
              <p>Locker: <code>{row.locker}</code></p>
              <p>Total Locks: <code>{row.totalLocks}</code></p>
              <details>
                <summary>Show locks ({row.locks?.length ?? 0})</summary>
                <pre>{JSON.stringify(row.locks ?? [], null, 2)}</pre>
              </details>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
