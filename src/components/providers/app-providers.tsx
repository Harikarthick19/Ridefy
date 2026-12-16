"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastProvider } from "@/components/shared/toast";
import { useDemoStore } from "@/features/demo/demo-store";

function CrossTabDemoSync() {
  React.useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "corporate-mobility-demo-v6") {
        void useDemoStore.persist.rehydrate();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <CrossTabDemoSync />
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}
