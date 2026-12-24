// Genera /api/sitemap con la página principal + todos los productos de Sanity.
module.exports = async function handler(req, res) {
  try {
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'kodiashopnicaragua.vercel.app';
    const SITE = `https://${host}`;
    const q = '*[_type == "product" && defined(title)]{"id":_id,"date":_updatedAt}';
    const r = await fetch(`https://pguwdz6e.apicdn.sanity.io/v2025-02-19/data/query/production?perspective=published&query=${encodeURIComponent(q)}`);
    if (!r.ok) throw new Error('Sanity ' + r.status);
    const items = (await r.json()).result.map((d) => ({ id: d.id, date: String(d.date || '').slice(0, 10) }));

    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const latest = items.map((i) => i.date).filter(Boolean).sort().pop();
    const rows = [`  <url><loc>${esc(SITE)}/</loc>${latest ? `<lastmod>${latest}</lastmod>` : ''}</url>`].concat(
      items.map((i) => `  <url><loc>${esc(`${SITE}/producto/${encodeURIComponent(i.id)}`)}</loc>${i.date ? `<lastmod>${i.date}</lastmod>` : ''}</url>`)
    );

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows.join('\n') + '\n</urlset>');
  } catch (e) {
    res.status(500).send('Error generando sitemap');
  }
};
