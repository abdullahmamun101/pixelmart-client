"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadProduct, DownloadRequestError } from "@/lib/download";

type DownloadButtonProps = {
  orderId: string;
  productId: string;
  productName: string;
  fileType?: string;
};

function downloadError(error: unknown) {
  if (error instanceof DownloadRequestError) {
    if (error.status === 401) return "Please sign in to download this product.";
    if (error.status === 403) return "You need to purchase this product before downloading it.";
    if (error.status === 404) return "This product is no longer available for download.";
    if (error.status === 410 || /expired/i.test(error.message)) return "This download link expired. Please try again.";
    if (error.status === 423 || error.status === 503) return "Downloads are currently blocked. Please try again later.";
    return error.message;
  }
  return "The download failed because of a network error. Please try again.";
}

export function DownloadButton({ orderId, productId, productName, fileType = "" }: DownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const startDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await downloadProduct(orderId, productId, productName, fileType);
      toast.success("Download started.");
    } catch (error) {
      toast.error(downloadError(error));
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Button type="button" size="sm" disabled={isDownloading} onClick={() => void startDownload()}>
      {isDownloading ? (
        <>
          <Loader2 className="animate-spin" aria-hidden="true" />
          Preparing...
        </>
      ) : (
        <>
          <Download aria-hidden="true" />
          Download
        </>
      )}
    </Button>
  );
}
