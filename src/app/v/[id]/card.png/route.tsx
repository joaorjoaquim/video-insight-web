import { readShared } from "../../../../lib/shared";
import { drawCard } from "./card";

export const dynamic = "force-static";
export const revalidate = 300;
export const generateStaticParams = () => [];

// The picture must be able to close with its link, and next/og would keep it for a year.
const HEADERS = { "Cache-Control": "public, max-age=0, must-revalidate" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shared = await readShared(id);
  if (!shared) return new Response("Gone", { status: 410, headers: HEADERS });

  // A title may have characters the fonts lack, and the one that has them may fail to come.
  const image = await drawCard(shared).catch(() => drawCard({ ...shared, title: "" }));
  return new Response(image, { headers: { ...HEADERS, "Content-Type": "image/png" } });
}
