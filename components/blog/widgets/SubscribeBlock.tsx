'use client';

import SubscribeForm from '../SubscribeForm';

/** Mid-article subscribe block: <div data-widget="subscribe-block"> in a draft. */
export default function SubscribeBlock({ accent }: { accent?: string }) {
  return (
    <div className="not-prose my-2">
      <SubscribeForm accent={accent || '#0aee3c'} />
    </div>
  );
}
