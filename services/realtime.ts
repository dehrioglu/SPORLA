import { supabase } from "@/services/supabase";

export function subscribeToChannel<T>(
  channelName: string,
  eventName: string,
  callback: (payload: T) => void
) {
  const client = supabase;

  if (!client) {
    return () => undefined;
  }

  const channel = client
    .channel(channelName)
    .on("broadcast", { event: eventName }, (payload) => callback(payload.payload as T))
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export async function broadcastRealtime<T>(channelName: string, eventName: string, payload: T) {
  if (!supabase) {
    return;
  }

  await supabase.channel(channelName).send({
    type: "broadcast",
    event: eventName,
    payload
  });
}
