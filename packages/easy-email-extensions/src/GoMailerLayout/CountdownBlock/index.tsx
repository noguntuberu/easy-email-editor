import {
  BasicType,
  IBlockData,
  createCustomBlock,
  mergeBlock,
  getPreviewClassName,
} from '@go-mailer/easy-email-core';
import { components } from '@go-mailer/easy-email-core';
import React from 'react';

const { Image } = components;

export const CountdownBlockType = 'go-mailer-countdown';

export const COUNTDOWN_API_URL = 'http://localhost:4010/images/countdown';

export type ICountdownBlock = IBlockData<
  {
    endDate: string;
    timezone: string;
    backgroundColor: string;
    textColor: string;
    fontSize: string;
    format: string;
    width: string;
    height: string;
    link: string;
    'container-background-color': string;
    /** Cached GIF URL returned by the countdown API — used in the render. */
    gifUrl: string;
  },
  Record<string, never>
>;

/** POST to the countdown API and return the GIF URL. */
export async function fetchCountdownGif(endDate: string): Promise<string> {
  const res = await fetch(COUNTDOWN_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ end_date: endDate }),
  });
  if (!res.ok) throw new Error(`Countdown API error ${res.status}`);
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    const json = await res.json();
    return json.location ?? json.url ?? json;
  }
  if (ct.startsWith('image/')) {
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }
  return res.text();
}

function defaultEndDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setSeconds(0, 0);
  return d.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:MM"
}

const COUNTDOWN_PLACEHOLDER_SRC = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="100" viewBox="0 0 600 100">
    <rect width="600" height="100" fill="#f4f2ef"/>
    <rect x="1" y="1" width="598" height="98" rx="4" fill="none" stroke="#dedad6" stroke-width="1.5" stroke-dasharray="8 4"/>
    <g transform="translate(278,26)">
      <rect width="44" height="32" rx="3" fill="none" stroke="#c8c4c0" stroke-width="1.5"/>
      <text x="22" y="21" text-anchor="middle" font-family="Inter,sans-serif" font-size="13" font-weight="700" fill="#c8c4c0">00</text>
    </g>
    <text x="300" y="72" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="500" fill="#b5b1ac">Set a deadline to activate countdown</text>
  </svg>`
)}`;

export const CountdownBlock = createCustomBlock<ICountdownBlock>({
  name: 'Countdown',
  type: CountdownBlockType,
  validParentType: [BasicType.COLUMN, 'advanced_column' as any],
  create: payload => {
    const defaultData: ICountdownBlock = {
      type: CountdownBlockType,
      data: { value: {} },
      attributes: {
        endDate: defaultEndDate(),
        timezone: 'UTC',
        backgroundColor: 'ffffff',
        textColor: '333333',
        fontSize: '30',
        format: 'DHMS',
        width: '600px',
        height: '100px',
        link: '',
        'container-background-color': '#ffffff',
        gifUrl: '',
      },
      children: [],
    };
    return mergeBlock(defaultData, payload);
  },
  render: ({ data, idx, mode }) => {
    const attrs = data.attributes;
    // gifUrl is stored by the panel after POSTing to the countdown API.
    // Fall back to the placeholder only when no GIF has been fetched yet.
    const effectiveSrc = attrs.gifUrl || COUNTDOWN_PLACEHOLDER_SRC;

    return (
      <Image
        css-class={mode === 'testing' ? getPreviewClassName(idx!, data.type) : ''}
        src={effectiveSrc}
        href={attrs.link || undefined}
        target='_blank'
        width={attrs.width}
        height={attrs.height || undefined}
        padding='0px'
        align='center'
        container-background-color={attrs['container-background-color']}
      />
    );
  },
});
