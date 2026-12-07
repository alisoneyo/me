// /xxvi lives in its own project (chapter26-nine.vercel.app). This passes requests through, as the old Vercel rewrites did.
const ORIGIN = 'https://chapter26-nine.vercel.app';

export async function onRequest({ request, params }) {
  const parts = [].concat(params.path || []).filter(Boolean);
  const url = new URL(request.url);
  let target;
  if (parts.length === 0) target = '/xxvi/index.html';
  else if (parts.length === 1 && parts[0] === 'board') target = '/xxvi/board.html';
  else if (parts[0] === 'api' && parts[1]) target = `/api/${parts[1]}`;
  else target = `/xxvi/${parts.join('/')}`;
  const init = { method: request.method, headers: new Headers(request.headers), redirect: 'manual' };
  init.headers.delete('host'); init.headers.delete('accept-encoding');
  if (!['GET', 'HEAD'].includes(request.method)) init.body = await request.arrayBuffer();
  const r = await fetch(ORIGIN + target + url.search, init);
  const out = new Response(r.body, r);
  out.headers.delete('x-vercel-id');
  return out;
}
