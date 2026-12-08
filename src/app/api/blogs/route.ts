import { NextResponse } from 'next/server';
import { fetchBlogsList, insertBlogPost, updateBlogPost, deleteBlogPostById } from '@/lib/db';
import { requireAuth, unauthorizedResponse } from "@/lib/auth";
import { hasValidBlogApiKey } from "@/lib/apiKey";
import { isRateLimited, clientKeyFromRequest } from "@/lib/rateLimit";
// Admin session, or the BLOG_API_KEY used by the automated writer.
async function authorise(req: Request, action: string) {
  if (await requireAuth(req)) return null;
  if (!hasValidBlogApiKey(req)) return unauthorizedResponse();
  if (isRateLimited(clientKeyFromRequest(req, `blog-${action}`))) {
    return NextResponse.json({ message: 'Too many requests, try again later.' }, { status: 429 });
  }
  return null;
}

// Helper to convert title to URL slug
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 -]/g, '') // remove invalid chars
    .replace(/\s+/g, '-')       // replace spaces with hyphens
    .replace(/-+/g, '-');       // collapse duplicate hyphens
}

// 1. GET: Fetch list of blog articles (Public)
export async function GET(req: Request) {
    const denied = await authorise(req, 'list');
    if (denied) return denied;
  try {
    const list = await fetchBlogsList();
    return NextResponse.json({ blogs: list }, { status: 200 });
  } catch (err: any) {
    console.error('❌ GET /api/blogs error:', err);
    return NextResponse.json({ message: 'Error retrieving insights list.' }, { status: 500 });
  }
}

// 2. POST: Create a new blog article. Accepts an admin session, or the
// BLOG_API_KEY (x-api-key header) so the weekly writer can publish directly.
export async function POST(req: Request) {
    const auth = await requireAuth(req);
    const viaApiKey = !auth && hasValidBlogApiKey(req);
    if (!auth && !viaApiKey) return unauthorizedResponse();
    if (viaApiKey && isRateLimited(clientKeyFromRequest(req, 'blog-publish'))) {
      return NextResponse.json({ message: 'Too many posts, try again later.' }, { status: 429 });
    }
  try {
    const data = await req.json();
    const { title, category, summary, banner_url, author, read_time, seo_keywords, meta_description, sections } = data;

    if (!title || !category || !summary || !author || !read_time || !sections) {
      return NextResponse.json({ message: 'Missing required blog fields.' }, { status: 400 });
    }

    // Auto-generate unique slug
    const slug = generateSlug(title) + '-' + Math.floor(Math.random() * 1000);

    const result = await insertBlogPost({
      slug,
      title,
      category,
      summary,
      banner_url,
      author,
      read_time,
      seo_keywords,
      meta_description,
      sections: typeof sections === 'string' ? sections : JSON.stringify(sections)
    });

    return NextResponse.json({ message: 'Blog post created successfully.', success: true, slug, db: result.db }, { status: 201 });
  } catch (err: any) {
    console.error('❌ POST /api/blogs error:', err);
    return NextResponse.json({ message: 'Error publishing blog post.' }, { status: 500 });
  }
}

// 3. PATCH: Update an existing blog article (admin session or BLOG_API_KEY)
export async function PATCH(req: Request) {
    const denied = await authorise(req, 'patch');
    if (denied) return denied;
  try {
    

    const data = await req.json();
    const { id, title, category, summary, banner_url, author, read_time, seo_keywords, meta_description, sections } = data;

    if (!id) {
      return NextResponse.json({ message: 'Blog ID is required for updates.' }, { status: 400 });
    }

    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (category !== undefined) updates.category = category;
    if (summary !== undefined) updates.summary = summary;
    if (banner_url !== undefined) updates.banner_url = banner_url;
    if (author !== undefined) updates.author = author;
    if (read_time !== undefined) updates.read_time = read_time;
    if (seo_keywords !== undefined) updates.seo_keywords = seo_keywords;
    if (meta_description !== undefined) updates.meta_description = meta_description;
    if (sections !== undefined) {
      updates.sections = typeof sections === 'string' ? sections : JSON.stringify(sections);
    }

    const result = await updateBlogPost(parseInt(id), updates);

    if (result.success) {
      return NextResponse.json({ message: 'Blog updated successfully.', success: true, db: result.db }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Blog post not found.' }, { status: 404 });
    }
  } catch (err: any) {
    console.error('❌ PATCH /api/blogs error:', err);
    return NextResponse.json({ message: 'Error modifying blog post.' }, { status: 500 });
  }
}

// 4. DELETE: Remove blog article (admin session or BLOG_API_KEY)
export async function DELETE(req: Request) {
    const denied = await authorise(req, 'delete');
    if (denied) return denied;
  try {
    const { searchParams } = new URL(req.url);
    const idString = searchParams.get('id');

    if (!idString) {
      return NextResponse.json({ message: 'Missing blog identifier.' }, { status: 400 });
    }

    await deleteBlogPostById(parseInt(idString));
    return NextResponse.json({ message: 'Blog post deleted successfully.', success: true }, { status: 200 });
  } catch (err: any) {
    console.error('❌ DELETE /api/blogs error:', err);
    return NextResponse.json({ message: 'Error removing blog post.' }, { status: 500 });
  }
}
