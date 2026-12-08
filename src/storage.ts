import { useEffect, useState } from "react";
import type { Entry } from "./types";

const KEY = "trackie:v1";

export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(entries)); }, [entries]);
  return [entries, setEntries] as const;
}
