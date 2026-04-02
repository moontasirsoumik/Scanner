import { useRef } from 'react';
import { ImagePlus } from 'lucide-react';
import { IconButton } from '../ui/IconButton';

interface GalleryButtonProps {
  onImageSelected: (file: File) => void;
}

/** Import image from device gallery */
export function GalleryButton({ onImageSelected }: GalleryButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <IconButton
        aria-label="Import from gallery"
        size="sm"
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus size={20} strokeWidth={1.75} />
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
