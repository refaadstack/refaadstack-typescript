import { NextRequest } from 'next/server';
import { slugify } from '@/lib/utils';
import {
  getSupabase,
  guard,
  optionalString,
  parseBoolean,
  parseStringList,
  resolveUniqueSlug,
  serverError,
  stringValue,
} from '@/lib/api-guard';

const DEFAULT_IMAGE = '/images/refaadstack-system-still.png';

function projectUrl(slug: string) {
  return `https://www.refaadstack.com/projects/${slug}`;
}

export async function GET(request: NextRequest) {
  const auth = guard(request);
  if (auth) return auth;

  return Response.json({
    methods: {
      GET: 'Docs - returns this spec',
      POST: 'Create a project',
      PUT: 'Update a project by id or slug',
      DELETE: 'Delete a project by id or slug',
    },
    auth: { header: 'x-api-key', value: '<BLOG_API_KEY>' },
    fields: {
      title: { type: 'string', required: true, description: 'Judul project' },
      slug: { type: 'string', required: false, default: 'auto dari title' },
      category: { type: 'string', required: false, default: 'Website' },
      summary: { type: 'string', required: false, default: null, description: 'Ringkasan singkat untuk card' },
      description: { type: 'string', required: false, default: null },
      challenge: { type: 'string', required: false, default: null },
      approach: { type: 'string', required: false, default: null },
      outcome: { type: 'string', required: false, default: null },
      services: { type: 'string[]', required: false, default: [] },
      stack: { type: 'string[]', required: false, default: [] },
      year: { type: 'string', required: false, default: 'tahun sekarang' },
      image_url: { type: 'string', required: false, default: DEFAULT_IMAGE },
      featured: { type: 'boolean', required: false, default: false },
      is_active: { type: 'boolean', required: false, default: true },
    },
    update: 'PUT accepts id or slug in the JSON body or ?id=... / ?slug=... in the query string. Send only the fields you want to change. To rename the slug, identify the record by id and pass a new slug.',
    delete: 'DELETE accepts ?id=... or ?slug=... in the query string.',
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
    const slug = await resolveUniqueSlug(supabase, 'projects', baseSlug);

    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        title,
        slug,
        category: stringValue(body.category) || 'Website',
        summary: optionalString(body.summary) ?? null,
        description: optionalString(body.description) ?? null,
        challenge: optionalString(body.challenge) ?? null,
        approach: optionalString(body.approach) ?? null,
        outcome: optionalString(body.outcome) ?? null,
        services: parseStringList(body.services),
        stack: parseStringList(body.stack),
        year: stringValue(body.year) || String(new Date().getFullYear()),
        image_url: stringValue(body.image_url) || DEFAULT_IMAGE,
        featured: parseBoolean(body.featured, false),
        is_active: parseBoolean(body.is_active, true),
      })
      .select('id, title, slug, category, featured, is_active, created_at')
      .single();

    if (error) return serverError(error);

    return Response.json(
      { success: true, project: { ...project, url: projectUrl(project.slug) } },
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
    const findQuery = supabase.from('projects').select('id, slug');
    const { data: existing } = await (id
      ? findQuery.eq('id', id)
      : findQuery.eq('slug', slug!)
    ).maybeSingle();

    if (!existing) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 });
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
          .from('projects')
          .select('id')
          .eq('slug', nextSlug)
          .maybeSingle();
        if (!conflict) updates.slug = nextSlug;
      }
    }
    if (body.category !== undefined) updates.category = stringValue(body.category) || 'Website';
    if (body.summary !== undefined) updates.summary = optionalString(body.summary);
    if (body.description !== undefined) updates.description = optionalString(body.description);
    if (body.challenge !== undefined) updates.challenge = optionalString(body.challenge);
    if (body.approach !== undefined) updates.approach = optionalString(body.approach);
    if (body.outcome !== undefined) updates.outcome = optionalString(body.outcome);
    if (body.services !== undefined) updates.services = parseStringList(body.services);
    if (body.stack !== undefined) updates.stack = parseStringList(body.stack);
    if (body.year !== undefined) updates.year = stringValue(body.year) || String(new Date().getFullYear());
    if (body.image_url !== undefined) updates.image_url = stringValue(body.image_url) || DEFAULT_IMAGE;
    if (body.featured !== undefined) updates.featured = parseBoolean(body.featured, false);
    if (body.is_active !== undefined) updates.is_active = parseBoolean(body.is_active, true);

    const { data: project, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', existing.id)
      .select('id, title, slug, category, featured, is_active, updated_at')
      .single();

    if (error) return serverError(error);

    return Response.json({ success: true, project: { ...project, url: projectUrl(project.slug) } });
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
    const findQuery = supabase.from('projects').select('id, slug');
    const { data: existing } = await (id
      ? findQuery.eq('id', id)
      : findQuery.eq('slug', slug!)
    ).maybeSingle();

    if (!existing) {
      return Response.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    const { error } = await supabase.from('projects').delete().eq('id', existing.id);
    if (error) return serverError(error);

    return Response.json({ success: true, id: existing.id, slug: existing.slug });
  } catch (error) {
    return serverError(error);
  }
}
