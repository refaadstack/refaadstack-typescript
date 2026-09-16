import { createClient } from '@supabase/supabase-js';
import { NextRequest } from 'next/server';

const RATE_LIMIT = 20;
const RATE_WINDOW = 60_000;
const rateStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(request: NextRequest): boolean {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  const entry = rateStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateStore.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }

  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

function guard(request: NextRequest): Response | null {
  const apiKey = request.headers.get('x-api-key');
  const expectedKey = process.env.BLOG_API_KEY;

  if (!expectedKey || apiKey !== expectedKey) {
    return Response.json({ success: false, error: 'Invalid API key' }, { status: 403 });
  }

  if (!checkRateLimit(request)) {
    return Response.json(
      { success: false, error: 'Rate limit exceeded. Max 20 req/min.' },
      { status: 429 }
    );
  }

  return null;
}

function serverError(error: unknown): Response {
  const message = process.env.NODE_ENV === 'production'
    ? 'Server error. Please try again later.'
    : error instanceof Error ? error.message : String(error);

  return Response.json({ success: false, error: message }, { status: 500 });
}

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function optionalString(value: unknown): string | null | undefined {
  if (value === null) return null;
  return typeof value === 'string' ? value.trim() || null : undefined;
}

function parseUrl(value: unknown): string | undefined {
  const url = stringValue(value);
  if (!url) return undefined;

  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? url : undefined;
  } catch {
    return undefined;
  }
}

function parseBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function parseSortOrder(value: unknown, fallback: number): number {
  if (value === undefined || value === null || value === '') return fallback;
  const number = Number(value);
  return Number.isInteger(number) ? number : fallback;
}

export async function GET(request: NextRequest) {
  const auth = guard(request);
  if (auth) return auth;

  return Response.json({
    methods: {
      GET: 'Docs - returns this spec',
      POST: 'Create a collection item',
      PUT: 'Update a collection item by id',
      DELETE: 'Delete a collection item by id',
    },
    auth: { header: 'x-api-key', value: '<BLOG_API_KEY>' },
    fields: {
      title: { type: 'string', required: true, description: 'Judul item' },
      url: { type: 'string (http/https)', required: true, description: 'URL tujuan' },
      description: { type: 'string', required: false, default: null },
      category: {
        type: 'string',
        required: false,
        default: 'recommendation',
        examples: ['affiliate', 'youtube', 'social', 'tools'],
      },
      image_url: { type: 'string', required: false, default: null },
      is_active: { type: 'boolean', required: false, default: true },
      sort_order: { type: 'integer', required: false, default: 0 },
    },
    update: 'PUT accepts id in the JSON body or ?id=... in the query string.',
  });
}

export async function POST(request: NextRequest) {
  const auth = guard(request);
  if (auth) return auth;

  try {
    const body = await request.json();
    const title = stringValue(body.title);
    const url = parseUrl(body.url);

    if (!title) {
      return Response.json({ success: false, error: 'Title is required' }, { status: 400 });
    }
    if (!url) {
      return Response.json(
        { success: false, error: 'A valid HTTP or HTTPS URL is required' },
        { status: 400 }
      );
    }

    const { data: item, error } = await getSupabase()
      .from('collection_items')
      .insert({
        title,
        url,
        description: optionalString(body.description) ?? null,
        category: stringValue(body.category) || 'recommendation',
        image_url: optionalString(body.image_url) ?? null,
        is_active: parseBoolean(body.is_active, true),
        sort_order: parseSortOrder(body.sort_order, 0),
      })
      .select('id, title, url, category, is_active, sort_order, created_at')
      .single();

    if (error) return serverError(error);

    return Response.json({ success: true, item }, { status: 201 });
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

    if (!id) {
      return Response.json({ success: false, error: 'Id is required' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (body.title !== undefined) {
      const title = stringValue(body.title);
      if (!title) {
        return Response.json({ success: false, error: 'Title cannot be empty' }, { status: 400 });
      }
      updates.title = title;
    }
    if (body.url !== undefined) {
      const url = parseUrl(body.url);
      if (!url) {
        return Response.json(
          { success: false, error: 'A valid HTTP or HTTPS URL is required' },
          { status: 400 }
        );
      }
      updates.url = url;
    }
    if (body.description !== undefined) updates.description = optionalString(body.description);
    if (body.category !== undefined) updates.category = stringValue(body.category) || 'recommendation';
    if (body.image_url !== undefined) updates.image_url = optionalString(body.image_url);
    if (body.is_active !== undefined) updates.is_active = parseBoolean(body.is_active, true);
    if (body.sort_order !== undefined) updates.sort_order = parseSortOrder(body.sort_order, 0);

    const { data: item, error } = await getSupabase()
      .from('collection_items')
      .update(updates)
      .eq('id', id)
      .select('id, title, url, category, is_active, sort_order, updated_at')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return Response.json({ success: false, error: 'Collection item not found' }, { status: 404 });
      }
      return serverError(error);
    }

    return Response.json({ success: true, item });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request: NextRequest) {
  const auth = guard(request);
  if (auth) return auth;

  try {
    const id = request.nextUrl.searchParams.get('id')?.trim();
    if (!id) {
      return Response.json({ success: false, error: 'Id query parameter is required' }, { status: 400 });
    }

    const { data: item, error: findError } = await getSupabase()
      .from('collection_items')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (findError) return serverError(findError);
    if (!item) {
      return Response.json({ success: false, error: 'Collection item not found' }, { status: 404 });
    }

    return Response.json({ success: true, id });
  } catch (error) {
    return serverError(error);
  }
}
