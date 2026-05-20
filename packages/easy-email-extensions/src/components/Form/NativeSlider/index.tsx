import React from 'react';
import styles from './index.module.scss';

export interface NativeSliderProps {
  value?: number;
  onChange?: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** If true the value badge shows a % suffix instead of px */
  percentMode?: boolean;
  /**
   * When set alongside percentMode, the badge shows both the % value and its
   * pixel equivalent — e.g. "50% · 300px" — where pixelMax is the 100% px value.
   */
  pixelMax?: number;
}

export function NativeSlider({
  value = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  percentMode = false,
  pixelMax,
}: NativeSliderProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(Number(e.target.value));
  };

  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;

  let label: string;
  if (pixelMax != null) {
    if (percentMode) {
      // value is 0-100 (%), pixelMax is the px at 100%
      const px = Math.round((value / 100) * pixelMax);
      label = `${value}% · ${px}px`;
    } else {
      // value is 0-pixelMax (px), display as % of pixelMax
      const pct = Math.round((value / pixelMax) * 100);
      label = `${pct}% · ${value}px`;
    }
  } else {
    label = `${value}${percentMode ? '%' : 'px'}`;
  }

  return (
    <div className={styles.row}>
      <input
        className={styles.range}
        type='range'
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        style={{ '--fill': `${pct}%` } as React.CSSProperties}
      />
      <span className={styles.val}>{label}</span>
    </div>
  );
}
