// Latest long-form YouTube video and latest Substack post for the home page (Cloudflare Pages Function).
// Cached at Cloudflare's edge for 30 minutes; the page keeps its built-in copy if this fails.
const YT = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCz7Rw3GpwKMeSBokU_IWZrA';
const SUBSTACK = 'https://thealisoneyo.substack.com/feed';

const decode = s => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  .trim();
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1]) : ''; };

async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'thealisoneyo.com feed reader' }, signal: AbortSignal.timeout(4000), cf: { cacheTtl: 1800 } });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.text();
}

async function latestVideo() {
  const xml = await get(YT);
  for (const entry of xml.split('<entry>').slice(1)) {
    const link = (entry.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] || '';
    if (link.includes('/shorts/')) continue; // the page shows a 16:9 player, so skip Shorts
    return { id: tag(entry, 'yt:videoId'), title: tag(entry, 'title'), date: tag(entry, 'published') };
  }
  return null;
}

async function latestPost() {
  const xml = await get(SUBSTACK);
  const item = xml.split('<item>')[1];
  if (!item) return null;
  const words = tag(item, 'content:encoded').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const image = (item.match(/<enclosure url="([^"]+)"/) || [])[1] || '';
  return {
    title: tag(item, 'title'), excerpt: tag(item, 'description'), link: tag(item, 'link'),
    date: new Date(tag(item, 'pubDate')).toISOString(), minutes: Math.max(1, Math.round(words / 230)), image: decode(image)
  };
}

export async function onRequestGet(context) {
  const cache = caches.default, key = new Request(new URL('/api/feeds/', context.request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const [video, post] = await Promise.allSettled([latestVideo(), latestPost()]);
  const res = new Response(JSON.stringify({
    video: video.status === 'fulfilled' ? video.value : null,
    post: post.status === 'fulfilled' ? post.value : null
  }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=1800' } });
  context.waitUntil(cache.put(key, res.clone()));
  return res;
}
