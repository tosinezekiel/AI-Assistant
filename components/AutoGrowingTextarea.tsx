"use client";

import { 
  TextareaHTMLAttributes, 
  useEffect, 
  useLayoutEffect,
  useRef, 
  useState,
  forwardRef,
  useImperativeHandle 
} from "react";

interface AutoGrowingTextareaProps 
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows' | 'className'> {
  minRows?: number;
  maxRows?: number;
  maxHeight?: string;
  className?: string;
  onBorderRadiusChange?: (radius: 'full' | 'lg' | 'md') => void;
}

export interface AutoGrowingTextareaRef {
  reset: () => void;
  focus: () => void;
}

const AutoGrowingTextarea = forwardRef<
  AutoGrowingTextareaRef,
  AutoGrowingTextareaProps
>(({ 
  minRows = 1, 
  maxRows = 6,
  maxHeight = "200px",
  className = "",
  value,
  onChange,
  onBorderRadiusChange,
  ...props 
}, ref) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [currentRows, setCurrentRows] = useState(minRows);

  const getBorderRadius = (rows: number): 'full' | 'lg' | 'md' => {
    if (rows <= minRows) {
      return 'full';
    } else if (rows >= maxRows) {
      return 'md';
    } else {
      return 'lg';
    }
  };

  const adjustHeight = (forceReset = false) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "0px";
    
    const computedStyle = window.getComputedStyle(textarea);
    const lineHeight = parseFloat(computedStyle.lineHeight) || 20;
    const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
    const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;
    const borderTop = parseFloat(computedStyle.borderTopWidth) || 0;
    const borderBottom = parseFloat(computedStyle.borderBottomWidth) || 0;
    
    const verticalPadding = paddingTop + paddingBottom;
    const verticalBorder = borderTop + borderBottom;
    
    const minHeight = lineHeight * minRows + verticalPadding + verticalBorder;
    const maxHeightPx = lineHeight * maxRows + verticalPadding + verticalBorder;
    
    if (forceReset) {
      textarea.style.height = `${minHeight}px`;
      textarea.style.overflowY = "hidden";
      setCurrentRows(minRows);
      const borderRadius = getBorderRadius(minRows);
      onBorderRadiusChange?.(borderRadius);
      return;
    }
    
    const scrollHeight = textarea.scrollHeight;
    
    const currentHeight = scrollHeight <= maxHeightPx ? scrollHeight : maxHeightPx;
    const contentHeight = currentHeight - verticalPadding - verticalBorder;
    const calculatedRows = Math.max(minRows, Math.ceil(contentHeight / lineHeight));
    
    setCurrentRows(calculatedRows);
    
    const borderRadius = getBorderRadius(calculatedRows);
    onBorderRadiusChange?.(borderRadius);
    
    if (scrollHeight <= maxHeightPx) {
      textarea.style.height = `${scrollHeight}px`;
      textarea.style.overflowY = "hidden";
    } else {
      textarea.style.height = `${maxHeightPx}px`;
      textarea.style.overflowY = "auto";
    }
  };

  useLayoutEffect(() => {
    adjustHeight();
  }, [value, minRows, maxRows]);

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (textareaRef.current) {
        adjustHeight(true);
      }
    },
    focus: () => {
      textareaRef.current?.focus();
    },
  }));

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    adjustHeight();
    onChange?.(e);
  };

  const borderRadiusClass = 
    currentRows <= minRows ? 'rounded-full' :
    currentRows >= maxRows ? 'rounded-md' :
    'rounded-lg';

  const getInitialHeight = () => {
    return `${20 * minRows + 24}px`;
  };

  return (
    <textarea
      {...props}
      ref={textareaRef}
      value={value}
      onChange={handleChange}
      className={`resize-none overflow-hidden transition-all duration-200 ${borderRadiusClass} ${className}`}
      style={{
        height: getInitialHeight(),
        maxHeight: maxHeight,
        overflowY: 'hidden',
        ...props.style,
      }}
    />
  );
});

AutoGrowingTextarea.displayName = "AutoGrowingTextarea";

export default AutoGrowingTextarea;
