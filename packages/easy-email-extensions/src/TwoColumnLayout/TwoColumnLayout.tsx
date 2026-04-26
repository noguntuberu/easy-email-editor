import { Card, ConfigProvider, Layout, Tabs } from '@arco-design/web-react';
import { useEditorProps, useFocusIdx } from '@go-mailer/easy-email-editor';
import React, { useEffect, useState } from 'react';
import { InteractivePrompt } from '../InteractivePrompt';
import { MergeTagBadgePrompt } from '../MergeTagBadgePrompt';
import { Blocks } from '../EditPanel/Blocks';
import { BlockLayer } from '../BlockLayer';
import { AttributePanel } from '../AttributePanel';
import { SourceCodePanel } from '../SourceCodePanel';
import { FullHeightOverlayScrollbars } from '../components/FullHeightOverlayScrollbars';
import {
  ExtensionProps,
  ExtensionProvider,
} from '../components/Providers/ExtensionProvider';
import { AdvancedType } from '@go-mailer/easy-email-core';
import enUS from '@arco-design/web-react/es/locale/en-US';
import styles from './index.module.scss';

const { TabPane } = Tabs;
const SIDEBAR_WIDTH = 380;

const defaultCategories: ExtensionProps['categories'] = [
  {
    get label() {
      return t('Content');
    },
    active: true,
    blocks: [
      { type: AdvancedType.TEXT },
      {
        type: AdvancedType.IMAGE,
        payload: { attributes: { padding: '0px 0px 0px 0px' } },
      },
      { type: AdvancedType.BUTTON },
      { type: AdvancedType.SOCIAL },
      { type: AdvancedType.DIVIDER },
      { type: AdvancedType.SPACER },
      { type: AdvancedType.HERO },
      { type: AdvancedType.WRAPPER },
    ],
  },
  {
    get label() {
      return t('Layout');
    },
    active: true,
    displayType: 'column',
    blocks: [
      {
        get title() {
          return t('2 columns');
        },
        payload: [
          ['50%', '50%'],
          ['33%', '67%'],
          ['67%', '33%'],
          ['25%', '75%'],
          ['75%', '25%'],
        ],
      },
      {
        get title() {
          return t('3 columns');
        },
        payload: [
          ['33.33%', '33.33%', '33.33%'],
          ['25%', '25%', '50%'],
          ['50%', '25%', '25%'],
        ],
      },
      {
        get title() {
          return t('4 columns');
        },
        payload: [['25%', '25%', '25%', '25%']],
      },
    ],
  },
];

export interface TwoColumnLayoutProps extends ExtensionProps {
  showSourceCode?: boolean;
  jsonReadOnly?: boolean;
  mjmlReadOnly?: boolean;
  showBlockLayer?: boolean;
}

export const TwoColumnLayout: React.FC<TwoColumnLayoutProps> = props => {
  const { height: containerHeight } = useEditorProps();
  const {
    showSourceCode = true,
    categories = defaultCategories,
    jsonReadOnly = false,
    mjmlReadOnly = true,
    showBlockLayer = true,
  } = props;

  const { setFocusIdx } = useFocusIdx();
  const [inited, setInited] = useState(false);

  useEffect(() => {
    setFocusIdx('');
    const timer = setTimeout(() => setInited(true), 100);
    return () => clearTimeout(timer);
  }, [setFocusIdx]);

  const tabHeight = `calc(${containerHeight} - 46px)`;

  return (
    <ExtensionProvider
      {...props}
      categories={categories}
      compact={false}
    >
      <ConfigProvider locale={enUS}>
        <Card
          style={{ padding: 0 }}
          bodyStyle={{ padding: 0, height: containerHeight, overflow: 'hidden' }}
        >
          <Layout
            className={styles.TwoColumnLayout}
            style={{ display: 'flex', width: '100%', overflow: 'hidden' }}
          >
            {/* ── Left sidebar ── */}
            <Layout.Sider
              style={{
                width: SIDEBAR_WIDTH,
                minWidth: SIDEBAR_WIDTH,
                maxWidth: SIDEBAR_WIDTH,
                height: containerHeight,
                background: '#fff',
                borderRight: '1px solid #e2e8f0',
                overflow: 'hidden',
              }}
            >
              <Tabs
                defaultActiveTab='blocks'
                className={styles.sidebarTabs}
                style={{ width: '100%' }}
              >
                {/* Blocks tab */}
                <TabPane
                  key='blocks'
                  title={t('Blocks')}
                >
                  <FullHeightOverlayScrollbars height={tabHeight}>
                    <Blocks />
                  </FullHeightOverlayScrollbars>
                </TabPane>

                {/* Layers tab */}
                {showBlockLayer && (
                  <TabPane
                    key='layers'
                    title={t('Layers')}
                  >
                    <FullHeightOverlayScrollbars height={tabHeight}>
                      <div style={{ padding: 20 }}>
                        <BlockLayer />
                      </div>
                    </FullHeightOverlayScrollbars>
                  </TabPane>
                )}

                {/* Settings tab */}
                <TabPane
                  key='settings'
                  title={t('Settings')}
                >
                  {inited && (
                    <>
                      {showSourceCode ? (
                        <Tabs
                          defaultActiveTab='attributes'
                          style={{ width: '100%' }}
                        >
                          <TabPane
                            key='attributes'
                            title={
                              <div style={{ height: 40, lineHeight: '40px' }}>
                                {t('Configuration')}
                              </div>
                            }
                          >
                            <FullHeightOverlayScrollbars
                              height={`calc(${tabHeight} - 46px)`}
                            >
                              <AttributePanel />
                            </FullHeightOverlayScrollbars>
                          </TabPane>
                          <TabPane
                            key='source'
                            destroyOnHide
                            title={
                              <div style={{ height: 40, lineHeight: '40px' }}>
                                {t('Source code')}
                              </div>
                            }
                          >
                            <FullHeightOverlayScrollbars
                              height={`calc(${tabHeight} - 46px)`}
                            >
                              <SourceCodePanel
                                jsonReadOnly={jsonReadOnly}
                                mjmlReadOnly={mjmlReadOnly}
                              />
                            </FullHeightOverlayScrollbars>
                          </TabPane>
                        </Tabs>
                      ) : (
                        <FullHeightOverlayScrollbars height={tabHeight}>
                          <AttributePanel />
                        </FullHeightOverlayScrollbars>
                      )}
                    </>
                  )}
                </TabPane>
              </Tabs>
            </Layout.Sider>

            {/* ── Canvas ── */}
            <Layout style={{ height: containerHeight, flex: 1, overflow: 'hidden' }}>
              {props.children}
            </Layout>
          </Layout>
        </Card>
        <InteractivePrompt />
        <MergeTagBadgePrompt />
      </ConfigProvider>
    </ExtensionProvider>
  );
};
