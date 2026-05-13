"use client";

import { useEffect, useState } from "react";
import { fetchSupportedLockerOverview } from "../lib/api";
import { SupportedLockerOverviewByChain } from "../lib/types";

const CHAIN_OPTIONS = [
  { value: "", label: "All" },
  { value: "56", label: "BSC (56)" },
  { value: "1", label: "Ethereum (1)" },
  { value: "8453", label: "Base (8453)" }
];

export function SupportedLockers() {
  const [chainId, setChainId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<SupportedLockerOverviewByChain[]>([]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchSupportedLockerOverview(chainId || undefined, 20, true);
        if (!active) return;
        setRows(res.chains);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to fetch supported lockers");
      } finally {
        if (active) setLoading(false);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [chainId]);

  return (
    <section className="panel">
      <h1>Supported Locker</h1>
      <p>GoPlus kullanmadan, zincirden kendi endpointimizle provider ve locker pool discovery listesi.</p>

      <div className="form">
        <label>
          Chain Filter
          <select value={chainId} onChange={(e) => setChainId(e.target.value)}>
            {CHAIN_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p>Loading supported lockers...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <div className="results">
          {rows.map((chain) => (
            <section key={chain.chainId} className="card">
              <h3>
                Chain <code>{chain.chainId}</code> - RPC: <code>{chain.rpcConfigured ? "configured" : "missing"}</code>
              </h3>
              <p>
                Providers: <code>{chain.providers.length}</code>
              </p>
              {chain.providers.map((provider) => (
                <article key={`${chain.chainId}-${provider.providerId}`} className="card">
                  <p>
                    Provider: <code>{provider.providerName}</code> ({provider.protocol} {provider.version})
                  </p>
                  <p>
                    Provider ID: <code>{provider.providerId}</code>
                  </p>
                  <p>
                    Status: <code>{provider.implemented ? "implemented" : "pending"}</code> / Discovery:{" "}
                    <code>{provider.supportsDiscovery ? "supported" : "not_supported"}</code>
                  </p>
                  <p>
                    Priority: <code>{provider.priority}</code>
                  </p>
                  <p>
                    Locker: <code>{provider.locker ?? "n/a"}</code>
                  </p>
                  {provider.discovery && (
                    <details>
                      <summary>Discovery Result</summary>
                      <pre>{JSON.stringify(provider.discovery, null, 2)}</pre>
                    </details>
                  )}
                </article>
              ))}
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
