"use client";

import { useState } from "react";
import { PoolLockChecker } from "./pool-lock-checker";
import { SupportedLockers } from "./supported-lockers";

type TabId = "supported" | "checker";

export function LockerTabs() {
  const [tab, setTab] = useState<TabId>("supported");

  return (
    <div className="tabs-shell">
      <nav className="tabs">
        <button
          type="button"
          className={tab === "supported" ? "tab active" : "tab"}
          onClick={() => setTab("supported")}
        >
          Supported Locker
        </button>
        <button
          type="button"
          className={tab === "checker" ? "tab active" : "tab"}
          onClick={() => setTab("checker")}
        >
          LP Lock Pool Checker
        </button>
      </nav>

      {tab === "supported" ? <SupportedLockers /> : <PoolLockChecker />}
    </div>
  );
}
