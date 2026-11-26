import { createServerFn } from "@tanstack/react-start";

// Gera links temporários só para fotos de álbuns publicados (servidor).
export const getPublishedPhotoUrls = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: albums } = await supabaseAdmin
    .from("wedding_albums").select("id").eq("is_published", true);
  const ids = (albums ?? []).map((a) => a.id);
  if (ids.length === 0) return {} as Record<string, string>;
  const { data: photos } = await supabaseAdmin
    .from("wedding_photos").select("id, storage_path").in("album_id", ids);
  const list = photos ?? [];
  if (list.length === 0) return {} as Record<string, string>;
  const { data: signed } = await supabaseAdmin.storage
    .from("wedding-photos")
    .createSignedUrls(list.map((p) => p.storage_path), 3600);
  const map: Record<string, string> = {};
  signed?.forEach((s, i) => {
    const p = list[i];
    if (p && s.signedUrl) map[p.id] = s.signedUrl;
  });
  return map;
});
