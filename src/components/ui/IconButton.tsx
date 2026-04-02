import { type ButtonHTMLAttributes, forwardRef } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ size = 'md', className = '', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`
          inline-flex items-center justify-center rounded-full
          text-text-secondary hover:text-white
          hover:bg-white/8 active:scale-[0.92]
          transition-[transform,background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)]
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
          disabled:opacity-30 disabled:pointer-events-none
          ${sizeClasses[size]} ${className}
        `}
        {...props}
      >
        {children}
      </button>
    );
  },
);

IconButton.displayName = 'IconButton';
