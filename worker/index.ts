interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

interface ArtworkRow {
  id: string;
  slug: string;
  title: string;
  artist: string;
  item_type?: string;
  year: number;
  collection_slug: string;
  collection_title: string;
  src: string;
  ratio: number;
  base_price_usd: number;
  edition_size: number;
  editions_remaining: number;
  medium: string;
  description: string;
  ai_analysis_json: string;
  featured: number;
}

function rowToArtwork(r: ArtworkRow) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    artist: r.artist,
    itemType: r.item_type || 'Painting',
    year: r.year,
    collectionSlug: r.collection_slug,
    collectionTitle: r.collection_title,
    src: r.src,
    ratio: r.ratio,
    basePriceUSD: r.base_price_usd,
    editionSize: r.edition_size,
    editionsRemaining: r.editions_remaining,
    medium: r.medium,
    description: r.description,
    aiAnalysis: JSON.parse(r.ai_analysis_json),
    featured: Boolean(r.featured),
  };
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/health') {
      return jsonResponse({ ok: true, studio: 'Manasi Bhaumik 2027' });
    }

    if (pathname === '/api/artworks' && request.method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM artworks ORDER BY created_at DESC, id ASC'
      ).all<ArtworkRow>();
      return jsonResponse({ artworks: (results || []).map(rowToArtwork) });
    }

    if (pathname === '/api/artworks/seed' && request.method === 'POST') {
      const body = (await request.json()) as { artworks: any[] };
      const list = body.artworks || [];
      const stmt = env.DB.prepare(
        `INSERT OR IGNORE INTO artworks
        (id, slug, title, artist, item_type, year, collection_slug, collection_title, src, ratio, base_price_usd, edition_size, editions_remaining, medium, description, ai_analysis_json, featured)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const batch = list.map((a) =>
        stmt.bind(
          a.id,
          a.slug,
          a.title,
          a.artist,
          a.itemType || 'Painting',
          a.year,
          a.collectionSlug,
          a.collectionTitle,
          a.src,
          a.ratio,
          a.basePriceUSD,
          a.editionSize,
          a.editionsRemaining,
          a.medium,
          a.description,
          JSON.stringify(a.aiAnalysis),
          a.featured ? 1 : 0
        )
      );
      if (batch.length > 0) await env.DB.batch(batch);
      return jsonResponse({ seeded: batch.length });
    }

    if (pathname === '/api/artworks' && request.method === 'POST') {
      const a = (await request.json()) as any;
      await env.DB.prepare(
        `INSERT INTO artworks
        (id, slug, title, artist, item_type, year, collection_slug, collection_title, src, ratio, base_price_usd, edition_size, editions_remaining, medium, description, ai_analysis_json, featured)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          a.id,
          a.slug,
          a.title,
          a.artist,
          a.itemType || 'Painting',
          a.year,
          a.collectionSlug,
          a.collectionTitle,
          a.src,
          a.ratio,
          a.basePriceUSD,
          a.editionSize,
          a.editionsRemaining,
          a.medium,
          a.description,
          JSON.stringify(a.aiAnalysis),
          a.featured ? 1 : 0
        )
        .run();
      return jsonResponse({ artwork: a }, 201);
    }

    if (pathname.startsWith('/api/artworks/')) {
      const id = decodeURIComponent(pathname.replace('/api/artworks/', ''));
      if (request.method === 'PATCH') {
        const body = (await request.json()) as { basePriceUSD: number };
        await env.DB.prepare('UPDATE artworks SET base_price_usd = ? WHERE id = ?')
          .bind(body.basePriceUSD, id)
          .run();
        return jsonResponse({ ok: true, id, basePriceUSD: body.basePriceUSD });
      }
      if (request.method === 'DELETE') {
        await env.DB.prepare('DELETE FROM artworks WHERE id = ?').bind(id).run();
        return jsonResponse({ ok: true, id });
      }
    }

    if (pathname === '/api/orders' && request.method === 'POST') {
      const body = (await request.json()) as {
        items: any[];
        subtotalUSD: number;
        currency: string;
      };
      const orderId = `ord-${Date.now()}`;
      await env.DB.prepare(
        'INSERT INTO orders (id, items_json, subtotal_usd, currency) VALUES (?, ?, ?, ?)'
      )
        .bind(orderId, JSON.stringify(body.items || []), body.subtotalUSD || 0, body.currency || 'INR')
        .run();
      return jsonResponse({ ok: true, orderId }, 201);
    }

    return env.ASSETS.fetch(request);
  },
};
