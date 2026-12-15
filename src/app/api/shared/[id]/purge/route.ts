import { revalidateTag } from "next/cache";
import { isShareId, shareTag, sharedApiUrl } from "../../../../../lib/shared";

/**
 * Drops the copy of a page whose link is closed. Anybody may call it, because it only does what the API confirms: an
 * open link stays as it is. The question goes straight to the API, since the stored answer is what may have to go.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isShareId(id)) return Response.json({ purged: false }, { status: 404 });

  const status = await fetch(sharedApiUrl(id), { cache: "no-store" }).then(
    (response) => response.status,
    () => null
  );
  if (status === 404 || status === 410) {
    revalidateTag(shareTag(id));
    return Response.json({ purged: true });
  }
  return Response.json({ purged: false }, { status: status === 200 ? 409 : 502 });
}
