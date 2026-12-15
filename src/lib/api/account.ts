import { isAxiosError } from "axios";
import api from "./axios";

interface ExportPage {
  videos: unknown[];
  next: number | null;
}

async function readPage(after: number): Promise<ExportPage> {
  const read = () => api.get<ExportPage>("/user/me/export", { params: { after }, timeout: 30_000 });
  return (await read().catch(read)).data;
}

/** Everything the API keeps about the person, put together page by page. */
export async function exportAccount(onProgress: (videos: number) => void): Promise<object> {
  const first = await readPage(0);
  const videos = [...first.videos];
  let { next } = first;
  while (next !== null) {
    onProgress(videos.length);
    const page = await readPage(next);
    videos.push(...page.videos);
    next = page.next;
  }
  const { next: _, ...account } = first;
  return { ...account, videos };
}

export type DeletionRefusal = "mismatch" | "signInAgain" | "failed";

/** Null when the account is gone. */
export async function deleteAccount(confirm: string): Promise<DeletionRefusal | null> {
  try {
    await api.delete("/user/me", { data: { confirm }, timeout: 30_000 });
    return null;
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status === 400) return "mismatch";
    return status === 403 ? "signInAgain" : "failed";
  }
}
