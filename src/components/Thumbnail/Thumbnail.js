import Image from "next/image";
import "./thumbnail.css";

export default function Thumbnail({ title, imageUrl, priority = false }) {
  if (!imageUrl) {
    return null;
  }

  return (
    <div className="thumbnail-container">
      <Image
        src={imageUrl}
        alt={title}
        className="thumbnail-image"
        fill
        sizes="(max-width: 768px) 100vw, 720px"
        priority={priority}
      />
      <div className="thumbnail-overlay">
        <h2 className="thumbnail-title">{title}</h2>
      </div>
    </div>
  );
}
