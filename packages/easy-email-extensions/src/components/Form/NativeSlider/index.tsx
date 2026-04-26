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
}

export function NativeSlider({
  value = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  percentMode = false,
}: NativeSliderProps) {
  const suffix = percentMode ? '%' : 'px';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(Number(e.target.value));
  };

  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;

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
      <span className={styles.val}>
        {value}
        {suffix}
      </span>
    </div>
  );
}
