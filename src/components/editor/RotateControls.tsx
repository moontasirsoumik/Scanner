import { RotateCcw, RotateCw } from 'lucide-react';
import { IconButton } from '../ui/IconButton';

interface RotateControlsProps {
  rotation: 0 | 90 | 180 | 270;
  onRotate: (rotation: 0 | 90 | 180 | 270) => void;
}

/** Rotate buttons — compact for toolbar use */
export function RotateControls({ rotation, onRotate }: RotateControlsProps) {
  const rotateLeft = () => {
    onRotate(((rotation - 90 + 360) % 360) as 0 | 90 | 180 | 270);
  };
  const rotateRight = () => {
    onRotate(((rotation + 90) % 360) as 0 | 90 | 180 | 270);
  };

  return (
    <div className="flex items-center gap-1">
      <IconButton aria-label="Rotate left" size="sm" onClick={rotateLeft}>
        <RotateCcw size={16} strokeWidth={1.75} />
      </IconButton>
      <IconButton aria-label="Rotate right" size="sm" onClick={rotateRight}>
        <RotateCw size={16} strokeWidth={1.75} />
      </IconButton>
    </div>
  );
}
