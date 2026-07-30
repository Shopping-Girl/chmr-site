'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { externalLinks } from '@/lib/config';

/**
 * Facebook Page plugin, loaded only when someone asks for it.
 *
 * The embed is an iframe served by facebook.com, and it sets Facebook's own
 * cookies and reports the visit the moment it renders — for every visitor,
 * whether or not they interact with it. Our cookie notice
 * (content/pages/cookies.md) promises: "No cookie that isn't strictly
 * necessary is set before you make a choice in the banner." Auto-loading this
 * on the homepage would break that promise on the station's own front page,
 * and it's the kind of thing a PIPEDA complaint is actually made of.
 *
 * So: nothing third-party loads until a click. That click is the choice. It
 * also keeps the holding page fast, since the plugin pulls a few hundred KB.
 */
export function FacebookFeed() {
  const [loaded, setLoaded] = useState(false);

  const src =
    `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(externalLinks.facebook)}` +
    '&tabs=timeline&width=500&height=560&small_header=false' +
    '&adapt_container_width=true&hide_cover=false&show_facepile=true';

  return (
    <div className="mx-auto mt-6 max-w-[500px] overflow-hidden rounded-[4px] border border-line">
      {loaded ? (
        <iframe
          src={src}
          title="CHMR-FM on Facebook"
          width="500"
          height="560"
          style={{ border: 'none', overflow: 'hidden', display: 'block', width: '100%' }}
          scrolling="no"
          frameBorder="0"
          allow="clipboard-write; encrypted-media; picture-in-picture; web-share"
        />
      ) : (
        <div className="bg-surface-lt px-6 py-10 text-center">
          <p className="card-title">Our Facebook page</p>
          <p className="caption mx-auto mt-2 max-w-[38ch]">
            Loading this pulls content from Facebook, which sets their cookies and tells them you
            were here. We won&apos;t do that unless you ask.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button size="sm" onClick={() => setLoaded(true)}>
              Load the feed
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={externalLinks.facebook} target="_blank" rel="noreferrer">
                Open on Facebook
              </a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
