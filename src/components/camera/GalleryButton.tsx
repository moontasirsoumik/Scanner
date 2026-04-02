import { useRef } from 'react';
import { ImagePlus } from 'lucide-react';
import { IconButton } from '../ui/IconButton';

interface GalleryButtonProps {
  onImageSelected: (file: File) => void;
}

/** Button to import an image from the device gallery */
export function GalleryButton({ onImageSelected }: GalleryButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <IconButton
        aria-label="Import from gallery"
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus size={24} strokeWidth={1.75} />
      </IconButton>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onImageSelected(file);
          if (inputRef.current) inputRef.current.value = '';
        }}
      />
    </>
  );
}
