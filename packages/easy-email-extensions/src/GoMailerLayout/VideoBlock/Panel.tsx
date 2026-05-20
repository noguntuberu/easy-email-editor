import React from 'react';
import { useFocusIdx, useEditorProps, useBlock, Stack } from '@go-mailer/easy-email-editor';
import { AttributesPanelWrapper } from '../../AttributePanel/components/attributes/AttributesPanelWrapper';
import { ImageUploaderField, TextField } from '../../components/Form';
import { Align } from '../../AttributePanel/components/attributes/Align';
import { Height } from '../../AttributePanel/components/attributes/Height';
import { Padding } from '../../AttributePanel/components/attributes/Padding';
import { Width } from '../../AttributePanel/components/attributes/Width';
import { Collapse, Grid, Space } from '@arco-design/web-react';
import { CollapseWrapper } from '../../AttributePanel/components/attributes/CollapseWrapper';

export function VideoPanel() {
  const { focusIdx } = useFocusIdx();
  const { onUploadImage } = useEditorProps();
  const { focusBlock, change } = useBlock();

  const src = focusBlock?.attributes?.src;
  const prevSrcRef = React.useRef(src);
  React.useEffect(() => {
    if (src && src !== prevSrcRef.current) {
      change(`${focusIdx}.attributes.height`, 'auto');
    }
    prevSrcRef.current = src;
  }, [src, focusIdx, change]);

  return (
    <AttributesPanelWrapper style={{ padding: 0 }}>
      <CollapseWrapper defaultActiveKey={['thumbnail', 'dimension', 'link']}>
        <Collapse.Item
          name='thumbnail'
          header={t('Thumbnail')}
        >
          <Stack
            vertical
            spacing='tight'
          >
            <ImageUploaderField
              label={t('Image')}
              labelHidden
              name={`${focusIdx}.attributes.src`}
              helpText={t('Upload or paste a URL for your video thumbnail.')}
              uploadHandler={onUploadImage}
              autoTrigger
            />
          </Stack>
        </Collapse.Item>

        <Collapse.Item
          name='dimension'
          header={t('Dimension')}
        >
          <Space direction='vertical'>
            <Width pixelMode />
            <Height />
            <Padding showResetAll />
            <Grid.Row>
              <Grid.Col span={24}>
                <Align />
              </Grid.Col>
            </Grid.Row>
          </Space>
        </Collapse.Item>

        <Collapse.Item
          name='link'
          header={t('Video Link')}
        >
          <Stack
            vertical
            spacing='tight'
          >
            <TextField
              label={t('Video URL')}
              name={`${focusIdx}.attributes.href`}
              placeholder='https://www.youtube.com/watch?v=...'
              helpText={t(
                'Paste your YouTube, Vimeo, or any video URL. Clicking the thumbnail will open it.',
              )}
            />
          </Stack>
        </Collapse.Item>
      </CollapseWrapper>
    </AttributesPanelWrapper>
  );
}
