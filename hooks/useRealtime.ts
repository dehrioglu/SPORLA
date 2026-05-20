import { useEffect } from "react";
import { subscribeToChannel } from "@/services/realtime";

export function useRealtime<T>(
  channelName: string,
  eventName: string,
  callback: (payload: T) => void
) {
  useEffect(() => {
    return subscribeToChannel<T>(channelName, eventName, callback);
  }, [callback, channelName, eventName]);
}
