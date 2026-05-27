"use client";
import { ClientProvider } from "./ClientContext";
import { PasswordGate } from "./PasswordGate";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <PasswordGate>
      <ClientProvider>
        <div className="min-h-screen flex">
          <Sidebar />
          <main className="flex-1 min-w-0 flex flex-col">{children}</main>
        </div>
      </ClientProvider>
    </PasswordGate>
  );
}
