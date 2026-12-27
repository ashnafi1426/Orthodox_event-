export interface UploadedMedia {
  id: string;
  url: string;
  type: "IMAGE" | "VIDEO";
  caption: string | null;
  altText: { en?: string; am?: string; om?: string } | null;
  clientApproved: boolean;
}

/** Uploads one file to the media library from the browser, with progress. */
export function uploadMediaFile(
  file: File,
  folder: string,
  onProgress: (percent: number) => void
): Promise<UploadedMedia> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media/upload");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      let body: { asset?: UploadedMedia; error?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && body.asset) {
        resolve(body.asset);
      } else {
        reject(new Error(body.error ?? "Upload failed. Please try again."));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload."));

    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    xhr.send(form);
  });
}
