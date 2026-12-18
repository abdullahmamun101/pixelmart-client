export class DownloadRequestError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "DownloadRequestError";
  }
}

type DownloadResponse = { url?: unknown; message?: unknown };

function filenameFor(name: string, fileType: string, url: URL) {
  const safeName = name.trim().replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "");
  const extension = fileType.toLowerCase().replace(/[^a-z0-9]/g, "") || url.searchParams.get("format")?.replace(/[^a-z0-9]/gi, "") || "bin";
  return `${safeName || "pixelmart-download"}.${extension}`;
}

export async function downloadProduct(orderId: string, productId: string, name: string, fileType: string) {
  let response: Response;
  try {
    response = await fetch(`/api/orders/${orderId}/download/${productId}`, { credentials: "include" });
  } catch {
    throw new DownloadRequestError(0, "The download request could not reach the server.");
  }

  const body = await response.json().catch(() => ({} as DownloadResponse));
  if (!response.ok) {
    const message = typeof body.message === "string" ? body.message : "The download could not be started.";
    throw new DownloadRequestError(response.status, message);
  }
  if (typeof body.url !== "string" || !body.url) throw new DownloadRequestError(502, "The download service returned an invalid file URL.");

  let url: URL;
  try { url = new URL(body.url, window.location.origin); } catch { throw new DownloadRequestError(502, "The download service returned an invalid file URL."); }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new DownloadRequestError(502, "The download service returned an invalid file URL.");

  const anchor = document.createElement("a");
  anchor.href = url.toString();
  anchor.download = filenameFor(name, fileType, url);
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
