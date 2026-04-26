import React, { useCallback } from 'react';

import { Menu, Popover } from '@arco-design/web-react';
import { IconFont } from '@go-mailer/easy-email-editor';
import styleText from '../../styles/ToolsPopover.css?inline';
import { usePersonalization } from '@extensions/hooks/usePersonalization';

export interface FontFamilyProps {
  execCommand: (cmd: string, value: any) => void;
  getPopupContainer: () => HTMLElement;
}

export function Personalization(props: FontFamilyProps) {
  const { personalizations } = usePersonalization();
  const { execCommand } = props;
  const [visible, setVisible] = React.useState(false);

  const onChange = useCallback(
    (val: string) => {
      execCommand('insertText', val);
      setVisible(false);
    },
    [execCommand],
  );

  const onVisibleChange = useCallback((v: boolean) => {
    setVisible(v);
  }, []);

  if (!personalizations || personalizations.length === 0) return null;

  return (
    <Popover
      trigger='click'
      color='#fff'
      position='bottom'
      className='easy-email-extensions-Tools-Popover'
      popupVisible={visible}
      onVisibleChange={onVisibleChange}
      content={
        <>
          <style>{styleText}</style>
          <div
            style={{
              minWidth: 180,
              maxWidth: 240,
              maxHeight: 350,
              overflowY: 'auto',
              overflowX: 'hidden',
            }}
          >
            <div
              style={{
                padding: '8px 12px 4px',
                fontSize: 10,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: '#9d9791',
              }}
            >
              {t('Personalization')}
            </div>
            <Menu
              onClickMenuItem={onChange}
              selectedKeys={[]}
              style={{ border: 'none', padding: '0 0 4px' }}
            >
              {personalizations.map(item => (
                <Menu.Item
                  style={{ lineHeight: '32px', height: 32, fontSize: 13 }}
                  key={item.value}
                >
                  {item.label}
                </Menu.Item>
              ))}
            </Menu>
          </div>
        </>
      }
      getPopupContainer={props.getPopupContainer}
    >
      <button
        className='easy-email-extensions-emailToolItem'
        style={{
          width: 'auto',
          padding: '0 10px',
          gap: 5,
          fontSize: 12,
          fontWeight: 600,
          color: '#6366f1',
          borderRadius: 6,
          background: 'rgba(99,102,241,0.08)',
          border: '1px solid rgba(99,102,241,0.2)',
          height: 26,
          display: 'inline-flex',
          alignItems: 'center',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
        }}
        title={t('Add personalization')}
      >
        <IconFont
          iconName='icon-personalization'
          style={{ fontSize: 12 }}
        />
        {t('Personalize')}
      </button>
    </Popover>
  );
}
