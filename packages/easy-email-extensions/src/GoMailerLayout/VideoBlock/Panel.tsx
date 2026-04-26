import React from 'react';
import { useFocusIdx, useEditorProps, Stack } from '@go-mailer/easy-email-editor';
import { AttributesPanelWrapper } from '../../AttributePanel/components/attributes/AttributesPanelWrapper';
import { ImageUploaderField, InputWithUnitField, TextField } from '../../components/Form';
import { Align } from '../../AttributePanel/components/attributes/Align';
import { Padding } from '../../AttributePanel/components/attributes/Padding';
import { Collapse, Grid, Space } from '@arco-design/web-react';
import { CollapseWrapper } from '../../AttributePanel/components/attributes/CollapseWrapper';

export function VideoPanel() {
  const { focusIdx } = useFocusIdx();
  const { onUploadImage } = useEditorProps();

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
            />
          </Stack>
        </Collapse.Item>

        <Collapse.Item
          name='dimension'
          header={t('Dimension')}
        >
          <Space direction='vertical'>
            <Grid.Row>
              <Grid.Col span={11}>
                <InputWithUnitField
                  label={t('Width')}
                  name={`${focusIdx}.attributes.width`}
                  unitOptions='default'
                />
              </Grid.Col>
            </Grid.Row>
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
