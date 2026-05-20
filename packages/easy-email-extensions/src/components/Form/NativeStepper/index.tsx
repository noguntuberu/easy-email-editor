import React from 'react';
import styles from './index.module.scss';

export interface NativeStepperProps {
  value?: number;
  onChange?: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export function NativeStepper({
  value,
  onChange,
  min = 0,
  max,
  step = 1,
}: NativeStepperProps) {
  const safeValue = value == null || isNaN(value) ? 0 : value;

  const decrement = () => {
    onChange?.(Math.max(min, safeValue - step));
  };

  const increment = () => {
    const next = safeValue + step;
    onChange?.(max != null ? Math.min(max, next) : next);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = parseInt(e.target.value, 10);
    if (!isNaN(n)) {
      const clamped = max != null ? Math.min(max, Math.max(min, n)) : Math.max(min, n);
      onChange?.(clamped);
    }
  };

  return (
    <div className={styles.stepper}>
      <button
        className={styles.btn}
        type='button'
        tabIndex={-1}
        onClick={decrement}
      >
        −
      </button>
      <input
        className={styles.input}
        type='number'
        value={safeValue}
        min={min}
        max={max}
        step={step}
        onChange={handleChange}
      />
      <span className={styles.unit}>px</span>
      <button
        className={styles.btn}
        type='button'
        tabIndex={-1}
        onClick={increment}
      >
        +
      </button>
    </div>
  );
}
