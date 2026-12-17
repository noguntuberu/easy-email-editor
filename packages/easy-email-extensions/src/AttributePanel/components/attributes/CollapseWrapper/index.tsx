import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Collapse, Space } from '@arco-design/web-react';
import { useBlock, useEditorProps, useFocusIdx } from '@go-mailer/easy-email-editor';
import { isAdvancedBlock } from '@go-mailer/easy-email-core';
import { Iteration } from '../Iteration';
import { Condition } from '../Condition';

export interface CollapseWrapperProps {
  defaultActiveKey: string[];
  children: React.ReactNode | React.ReactElement;
}

export const CollapseWrapper: React.FC<CollapseWrapperProps> = ({ defaultActiveKey, children }) => {
  const { enabledLogic } = useEditorProps();
  const [activeKeys, setActiveKeys] = useState<string[]>([defaultActiveKey[0]]);

  const { focusBlock } = useBlock();
  const { focusIdx } = useFocusIdx();

  // Capture once — each panel's first key is fixed, but the array literal
  // is a new reference on every parent render, so we must not put it in deps.
  const firstKeyRef = useRef(defaultActiveKey[0]);

  // Reset to first section whenever the selected block changes
  useEffect(() => {
    setActiveKeys([firstKeyRef.current]);
  }, [focusIdx]);
  const value = focusBlock?.data?.value;

  const isAdvancedBlockType = isAdvancedBlock(focusBlock?.type);

  const iterationEnabled =
    isAdvancedBlockType && Boolean(value?.iteration && value?.iteration?.enabled);

  const conditionEnabled =
    isAdvancedBlockType && Boolean(value?.condition && value?.condition?.enabled);

  // Accordion: only one panel open at a time
  const onChange = useCallback(
    (key: string, keys: string[]) => {
      setActiveKeys(keys.length > activeKeys.length ? [key] : []);
    },
    [activeKeys],
  );

  useEffect(() => {
    if (!isAdvancedBlockType) return;

    if (iterationEnabled) {
      setActiveKeys(keys => [...keys, 'Iteration']);
    } else {
      setActiveKeys(keys => keys.filter(k => k !== 'Iteration'));
    }
  }, [iterationEnabled, isAdvancedBlockType]);

  useEffect(() => {
    if (!isAdvancedBlockType) return;

    if (conditionEnabled) {
      setActiveKeys(keys => [...keys, 'Condition']);
    } else {
      setActiveKeys(keys => keys.filter(k => k !== 'Condition'));
    }
  }, [conditionEnabled, isAdvancedBlockType]);

  return (
    <Space
      size='large'
      direction='vertical'
      style={{ width: '100%' }}
    >
      <Collapse
        onChange={onChange}
        activeKey={activeKeys}
      >
        {children}
        {enabledLogic && (
          <>
            <Iteration />
            <Condition />
          </>
        )}
      </Collapse>
      <div />
      <div />
      <div />
    </Space>
  );
};
