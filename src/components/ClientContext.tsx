"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CLIENTS, getClient, type ClientConfig } from "@/lib/clients";

type Ctx = {
  client: ClientConfig;
  setClientId: (id: string) => void;
  clients: ClientConfig[];
};

const ClientCtx = createContext<Ctx | null>(null);

export function ClientProvider({ children }: { children: React.ReactNode }) {
  const [clientId, setClientId] = useState<string>(CLIENTS[0].id);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("oc.clientId");
      if (stored && CLIENTS.some((c) => c.id === stored)) setClientId(stored);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("oc.clientId", clientId);
    } catch {}
  }, [clientId]);

  const value = useMemo<Ctx>(
    () => ({ client: getClient(clientId), setClientId, clients: CLIENTS }),
    [clientId]
  );

  return <ClientCtx.Provider value={value}>{children}</ClientCtx.Provider>;
}

export function useClient() {
  const ctx = useContext(ClientCtx);
  if (!ctx) throw new Error("ClientProvider missing");
  return ctx;
}
