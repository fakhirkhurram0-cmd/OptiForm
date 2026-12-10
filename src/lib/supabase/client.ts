
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl =
  "https://wkluftytycfavmfgnqay.supabase.co";

const supabasePublishableKey =
  "sb_publishable_wLowREPTwwJ2l4lZipgyCw_ovjALlOZ";

export function createClient() {
  return createBrowserClient(
    supabaseUrl,
    supabasePublishableKey
  );
}
