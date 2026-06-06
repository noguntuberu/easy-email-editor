import { Field, UseFieldConfig } from 'react-final-form';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRefState } from '@go-mailer/easy-email-editor';
import { debounce } from 'lodash';
import { Form, FormItemProps } from '@arco-design/web-react';

export interface EnhancerProps {
  name: string;
  onChangeAdapter?: (value: any) => any;
  validate?: (value: any) => string | undefined | Promise<string | undefined>;
  config?: UseFieldConfig<any, any>;
  changeOnBlur?: boolean;
  formItem?: FormItemProps;
  label?: FormItemProps['label'];
  inline?: boolean;
  equalSpacing?: boolean;
  required?: boolean;
  autoComplete?: 'on' | 'off';
  style?: React.CSSProperties;
  helpText?: React.ReactNode;
  debounceTime?: number;
  labelHidden?: boolean;
  value_type?: string;
  range?: boolean;
}

const parse = (v: any) => v;
export default function enhancer<P extends { onChange?: (...rest: any) => any }>(
  Component: React.FC<any>,
  changeAdapter: (args: Parameters<NonNullable<P['onChange']>>) => any,
  option?: { debounceTime: number },
) {
  return (props: EnhancerProps & Omit<P, 'value' | 'onChange' | 'mutators'>) => {
    const {
      name,
      validate,
      onChangeAdapter,
      changeOnBlur,
      inline,
      equalSpacing,
      formItem,
      label,
      required,
      style,
      helpText,
      autoComplete,
      labelHidden,
      value_type,
      ...rest
    } = props;

    const debounceTime = props.debounceTime || option?.debounceTime || 300;

    const config = useMemo(() => {
      return {
        ...props.config,
        validate: validate,
        parse: props.config?.parse || parse,
      };
    }, [props.config, validate]);

    const [currentValue, setCurrentValue] = useState(value_type === 'number' ? 0 : '');
    const currentValueRef = useRefState(currentValue);

    const layoutStyle = useMemo((): FormItemProps => {
      if (equalSpacing) {
        return {
          labelCol: {
            span: 11,
            style: {
              textAlign: 'left',
              paddingRight: 0,
            },
          },
          wrapperCol: {
            span: 11,
            offset: 1,
            style: {
              textAlign: 'right',
            },
          },
        };
      }
      if (inline) {
        return {
          labelCol: {
            span: 7,
            style: {
              textAlign: 'right',
              paddingRight: 0,
            },
          },
          wrapperCol: {
            span: 16,
            offset: 1,
            style: {},
          },
        };
      }

      return {
        labelCol: {
          span: 24,
          style: {
            paddingRight: 0,
          },
        },
        wrapperCol: {
          span: 24,
        },
      };
    }, [equalSpacing, inline]);

    return useMemo(() => {
      return (
        <Field
          name={name}
          {...config}
        >
          {({ input: { onBlur, onChange, value }, meta }) => {
            // Keep latest callbacks in refs so the debounce function never
            // needs to be recreated — react-final-form rotates onChange/onBlur
            // on every render, and recreating the debounce cancels pending calls.
            const onChangeRef = useRef(onChange);
            const onBlurRef = useRef(onBlur);
            onChangeRef.current = onChange;
            onBlurRef.current = onBlur;

            // True while a user edit is queued but not yet committed to form state.
            // Prevents the sync effect below from reverting the visible value.
            const isPendingRef = useRef(false);

            // eslint-disable-next-line react-hooks/exhaustive-deps
            const debounceCallbackChange = useMemo(
              () =>
                debounce((val: any) => {
                  onChangeRef.current(val);
                  onBlurRef.current();
                  isPendingRef.current = false;
                }, debounceTime),
              [debounceTime], // stable — does not depend on onChange/onBlur
            );

            // Commit (flush) any pending debounce when the field unmounts so an
            // in-flight edit is never silently dropped. The panel can remount at
            // unpredictable times (e.g. when a remote image finishes loading and
            // the canvas re-renders); cancelling here caused erratic value resets
            // where the user had to re-enter the value or press undo.
            useEffect(
              () => () => debounceCallbackChange.flush(),
              [debounceCallbackChange],
            );

            const onFieldChange: P['onChange'] = useCallback(
              (e: any) => {
                const newVal = onChangeAdapter
                  ? onChangeAdapter(changeAdapter(e))
                  : changeAdapter(e);

                isPendingRef.current = true;
                setCurrentValue(newVal);
                if (!changeOnBlur) {
                  debounceCallbackChange(newVal);
                }
              },
              [debounceCallbackChange],
            );

            const onFieldBlur = useCallback(() => {
              if (changeOnBlur) {
                onChangeRef.current(currentValueRef.current);
                onBlurRef.current();
              } else {
                // Commit any pending edit immediately on blur instead of waiting
                // out the debounce window, which narrows the race against async
                // re-renders (e.g. remote image loads) that could remount the field.
                debounceCallbackChange.flush();
              }
            }, [debounceCallbackChange]);

            useEffect(() => {
              // Skip sync while the user has an uncommitted edit in flight.
              if (isPendingRef.current) return;

              let cleanedValue = value;
              if (value_type && value_type === 'number' && !props.range) {
                cleanedValue = Number(value);
              }
              setCurrentValue(cleanedValue);
            }, [value]);

            return (
              <Form.Item
                style={{
                  ...style,
                  margin: '0px',
                }}
                rules={required ? [{ required: true }] : undefined}
                {...layoutStyle}
                {...formItem}
                label={labelHidden ? undefined : label || formItem?.label}
                labelAlign='left'
                validateStatus={meta.touched && meta.error ? 'error' : undefined}
                help={meta.touched && meta.error ? meta.error : helpText}
              >
                <Component
                  autoComplete={autoComplete}
                  {...rest}
                  name={name}
                  checked={currentValue}
                  value={currentValue}
                  onChange={onFieldChange}
                  onBlur={onFieldBlur}
                />
              </Form.Item>
            );
          }}
        </Field>
      );
    }, [
      autoComplete,
      changeOnBlur,
      config,
      currentValue,
      currentValueRef,
      debounceTime,
      formItem,
      helpText,
      label,
      labelHidden,
      layoutStyle,
      name,
      onChangeAdapter,
      required,
      rest,
      style,
    ]);
  };
}
