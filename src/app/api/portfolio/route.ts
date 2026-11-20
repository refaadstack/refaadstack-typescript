import { NextRequest } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { slugify } from '@/lib/utils';
import {
  getSupabase,
  guard,
  optionalString,
  parseBoolean,
  parseStringList,
  parseUrlList,
  resolveUniqueSlug,
  serverError,
  stringValue,
} from '@/lib/api-guard';

function portfolioUrl(slug: string) {
  return `https://www.refaadstack.com/portfolio/${slug}`;
}

async function replacePortfolioImages(
  supabase: SupabaseClient,
  portfolioId: string,
  images: string[]
) {
  await supabase.from('portfolio_images').delete().eq('portfolio_id', portfolioId);

  if (images.length === 0) return;

  await supabase.from('portfolio_images').insert(
    images.map((imageUrl, index) => ({
      portfolio_id: portfolioId,
      image_url: imageUrl,
      sort_order: index,
    }))
  );
}

export async function GET(request: NextRequest) {
  const auth = guard(request);
  if (auth) return auth;

  return Response.json({
    methods: {
      GET: 'Docs - returns this spec',
      POST: 'Create a portfolio (with images)',
      PUT: 'Update a portfolio by id or slug',
      DELETE: 'Delete a portfolio by id or slug',
    },
    auth: { header: 'x-api-key', value: '<BLOG_API_KEY>' },
    fields: {
      title: { type: 'string', required: true, description: 'Judul portfolio' },
      slug: { type: 'string', required: false, default: 'auto dari title' },
      category: { type: 'string', required: false, default: 'Website' },
      short_description: { type: 'string', required: false, default: null, description: 'Ringkasan untuk card listing' },
      full_description: { type: 'string', required: false, default: null },
      problem: { type: 'string', required: false, default: null },
      solution: { type: 'string', required: false, default: null },
      impact_result: { type: 'string', required: false, default: null },
      tech_stack: { type: 'string[]', required: false, default: [] },
      featured: { type: 'boolean', required: false, default: false },
      images: {
        type: 'string[] (http/https)',
        required: false,
        default: [],
        description: 'Daftar URL gambar. Gambar pertama jadi cover. Saat PUT, mengirim images akan MENGGANTI semua gambar lama.',
      },
    },
    update: 'PUT accepts id or slug in the JSON body or ?id=... / ?slug=... in the query string. Send only the fields you want to change. To rename the slug, identify the record by id and pass a new slug.',
    delete: 'DELETE accepts ?id=... or ?slug=... in the query string. Gambar ikut terhapus.',
  });
}

export async function POST(request: NextRequest) {
  const auth = guard(request);
  if (auth) return auth;

  try {
    const body = await request.json();
    const title = stringValue(body.title);

    if (!title) {
      return Response.json({ success: false, error: 'Title is required' }, { status: 400 });
    }

    const supabase = getSupabase();
    const baseSlug = stringValue(body.slug) || slugify(title);
    const slug = await resolveUniqueSlug(supabase, 'portfolios', baseSlug);

    const { data: portfolio, error } = await supabase
      .from('portfolios')
      .insert({
        title,
        slug,
        category: stringValue(body.category) || 'Website',
        short_description: optionalString(body.short_description) ?? null,
        full_description: optionalString(body.full_description) ?? null,
        problem: optionalString(body.problem) ?? null,
        solution: optionalString(body.solution) ?? null,
        impact_result: optionalString(body.impact_result) ?? null,
        tech_stack: parseStringList(body.tech_stack),
        featured: parseBoolean(body.featured, false),
      })
      .select('id, title, slug, category, featured, created_at')
      .single();

    if (error) return serverError(error);

    const images = parseUrlList(body.images);
    if (images.length > 0) {
      await replacePortfolioImages(supabase, portfolio.id, images);
    }

    return Response.json(
      {
        success: true,
        portfolio: {
          ...portfolio,
          images,
          url: portfolioUrl(portfolio.slug),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return serverError(error);
  }
}

export async function PUT(request: NextRequest) {
  const auth = guard(request);
  if (auth) return auth;

  try {
    const body = await request.json();
    const id = stringValue(body.id) || request.nextUrl.searchParams.get('id')?.trim();
    const slug = stringValue(body.slug) || request.nextUrl.searchParams.get('slug')?.trim();

    if (!id && !slug) {
      return Response.json(
        { success: false, error: 'Id or slug is required' },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    const findQuery = supabase.from('portfolios').select('id, slug');
    const { data: existing } = await (id
      ? findQuery.eq('id', id)
      : findQuery.eq('slug', slug!)
    ).maybeSingle();

    if (!existing) {
      return Response.json({ success: false, error: 'Portfolio not found' }, { status: 404 });
    }

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (body.title !== undefined) {
      const title = stringValue(body.title);
      if (!title) {
        return Response.json({ success: false, error: 'Title cannot be empty' }, { status: 400 });
      }
      updates.title = title;
    }
    if (body.slug !== undefined && id) {
      const nextSlug = stringValue(body.slug);
      if (nextSlug && nextSlug !== existing.slug) {
        const { data: conflict } = await supabase
          .from('portfolios')
          .select('id')
          .eq('slug', nextSlug)
          .maybeSingle();
        if (!conflict) updates.slug = nextSlug;
      }
    }
    if (body.category !== undefined) updates.category = stringValue(body.category) || 'Website';
    if (body.short_description !== undefined) updates.short_description = optionalString(body.short_description);
    if (body.full_description !== undefined) updates.full_description = optionalString(body.full_description);
    if (body.problem !== undefined) updates.problem = optionalString(body.problem);
    if (body.solution !== undefined) updates.solution = optionalString(body.solution);
    if (body.impact_result !== undefined) updates.impact_result = optionalString(body.impact_result);
    if (body.tech_stack !== undefined) updates.tech_stack = parseStringList(body.tech_stack);
    if (body.featured !== undefined) updates.featured = parseBoolean(body.featured, false);

    const { data: portfolio, error } = await supabase
      .from('portfolios')
      .update(updates)
      .eq('id', existing.id)
      .select('id, title, slug, category, featured, updated_at')
      .single();

    if (error) return serverError(error);

    if (body.images !== undefined) {
      await replacePortfolioImages(supabase, existing.id, parseUrlList(body.images));
    }

    const { data: images } = await supabase
      .from('portfolio_images')
      .select('image_url, sort_order')
      .eq('portfolio_id', existing.id)
      .order('sort_order', { ascending: true });

    return Response.json({
      success: true,
      portfolio: {
        ...portfolio,
        images: (images || []).map((image) => image.image_url),
        url: portfolioUrl(portfolio.slug),
      },
    });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request: NextRequest) {
  const auth = guard(request);
  if (auth) return auth;

  try {
    const id = request.nextUrl.searchParams.get('id')?.trim();
    const slug = request.nextUrl.searchParams.get('slug')?.trim();

    if (!id && !slug) {
      return Response.json(
        { success: false, error: 'Id or slug query parameter is required' },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    const findQuery = supabase.from('portfolios').select('id, slug');
    const { data: existing } = await (id
      ? findQuery.eq('id', id)
      : findQuery.eq('slug', slug!)
    ).maybeSingle();

    if (!existing) {
      return Response.json({ success: false, error: 'Portfolio not found' }, { status: 404 });
    }

    const { error } = await supabase.from('portfolios').delete().eq('id', existing.id);
    if (error) return serverError(error);

    return Response.json({ success: true, id: existing.id, slug: existing.slug });
  } catch (error) {
    return serverError(error);
  }
}
