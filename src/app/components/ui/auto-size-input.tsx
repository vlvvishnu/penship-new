import * as React from 'react';
import { cn } from '@/lib/utils';

export interface AutoSizeInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  minWidth?: number;
  maxWidth?: number;
}

const AutoSizeInput = React.forwardRef<HTMLInputElement, AutoSizeInputProps>(
  ({ className, minWidth = 100, maxWidth = 400, value, onChange, ...props }, ref) => {
    const [width, setWidth] = React.useState(minWidth);
    const spanRef = React.useRef<HTMLSpanElement>(null);

    React.useEffect(() => {
      if (spanRef.current) {
        const textWidth = spanRef.current.offsetWidth;
        const newWidth = Math.min(Math.max(textWidth + 20, minWidth), maxWidth);
        setWidth(newWidth);
      }
    }, [value, minWidth, maxWidth]);

    return (
      <div className="relative inline-block">
        <span
          ref={spanRef}
          className="invisible absolute whitespace-pre"
          style={{
            fontSize: 'inherit',
            fontFamily: 'inherit',
            fontWeight: 'inherit',
          }}
        >
          {value || props.placeholder || ''}
        </span>
        <input
          ref={ref}
          value={value}
          onChange={onChange}
          className={cn(className)}
          style={{ width: `${width}px` }}
          {...props}
        />
      </div>
    );
  }
);

AutoSizeInput.displayName = 'AutoSizeInput';

export { AutoSizeInput };
