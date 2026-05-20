import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

export function useAuthBootstrap() {
  const hydrateSession = useAppStore((state) => state.hydrateSession);

  useEffect(() => {
    void hydrateSession();
  }, [hydrateSession]);
}
