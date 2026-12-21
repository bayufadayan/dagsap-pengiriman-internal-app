import "./BaAttachmentPage.css";

import { useEffect, useState } from "react";

export default function BaAttachmentPage({ file, url, index }) {
  const [objectUrl, setObjectUrl] = useState("");
  useEffect(() => {
    if (!file) return undefined;
    const source = URL.createObjectURL(file);
    setObjectUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [file]);

  return (
    <div className="ba-attachment-page">
      {(url || objectUrl) && <img src={url || objectUrl} alt={`Lampiran halaman ${index}`} />}
    </div>
  );
}
