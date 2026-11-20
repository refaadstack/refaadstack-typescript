import { createClient, type SupabaseClient } from '@supabase/supabase-js';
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

export function guard(request: NextRequest): Response | null {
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

export function serverError(error: unknown): Response {
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Server error. Please try again later.'
      : error instanceof Error
        ? error.message
        : String(error);

  return Response.json({ success: false, error: message }, { status: 500 });
}

export function getSupabase(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export function optionalString(value: unknown): string | null | undefined {
  if (value === null) return null;
  return typeof value === 'string' ? value.trim() || null : undefined;
}

export function parseUrl(value: unknown): string | undefined {
  const url = stringValue(value);
  if (!url) return undefined;

  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? url : undefined;
  } catch {
    return undefined;
  }
}

export function parseBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return fallback;
}

export function parseInteger(value: unknown, fallback: number): number {
  if (value === undefined || value === null || value === '') return fallback;
  const number = Number(value);
  return Number.isInteger(number) ? number : fallback;
}

export function parseStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

export function parseUrlList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => parseUrl(item)).filter((url): url is string => Boolean(url));
}

export async function resolveUniqueSlug(
  supabase: SupabaseClient,
  table: string,
  slug: string
): Promise<string> {
  const { data } = await supabase.from(table).select('slug').eq('slug', slug).maybeSingle();
  if (!data) return slug;
  return `${slug}-${Date.now().toString(36)}`;
}
