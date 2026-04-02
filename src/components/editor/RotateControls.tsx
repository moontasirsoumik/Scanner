import { RotateCcw, RotateCw } from 'lucide-react';
import { IconButton } from '../ui/IconButton';

interface RotateControlsProps {
  rotation: 0 | 90 | 180 | 270;
  onRotate: (rotation: 0 | 90 | 180 | 270) => void;
}

/** Buttons to rotate the scanned page by 90° increments */
export function RotateControls({ rotation, onRotate }: RotateControlsProps) {
  const rotateLeft = () => {
    onRotate(((rotation - 90 + 360) % 360) as 0 | 90 | 180 | 270);
  };
  const rotateRight = () => {
    onRotate(((rotation + 90) % 360) as 0 | 90 | 180 | 270);
  };

  return (
    <div className="flex items-center gap-2">
      <IconButton aria-label="Rotate left" onClick={rotateLeft}>
        <RotateCcw size={20} strokeWidth={1.75} />
      </IconButton>
      <IconButton aria-label="Rotate right" onClick={rotateRight}>
        <RotateCw size={20} strokeWidth={1.75} />
      </IconButton>
    </div>
  );
}
