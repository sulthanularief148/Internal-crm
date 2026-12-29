# Automated blog drafts

Claude (or any script) can send articles to the panel as **drafts**. A draft
never shows on webfarmtech.com until the owner presses **Publish** on the **Blog**
page, where drafts to check are listed first.

## Setup (once)

1. Make a random key of at least 32 characters, for example:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. In Vercel → project **internal-crm** → Settings → Environment Variables, add
   `BLOG_API_KEY` = that key (Production), then redeploy.
3. Give the same key to whatever sends the drafts. Never commit it.

The key can create drafts (`POST /api/blogs/drafts`) and publish new posts
directly (`POST /api/blogs`, same body; `author` and `read_time` required).
It can also fix or remove posts: `PATCH /api/blogs` with `{ id, ...fields }`
and `DELETE /api/blogs?id=<id>`. `GET /api/blogs` lists published posts (all of
them are public anyway). Each kind of request is allowed 10 times in 15 minutes.
What the key changes shows in **History** as "Blog writer".

## Sending a draft

```
POST https://admin.webfarmtech.com/api/blogs/drafts
x-api-key: <BLOG_API_KEY>
Content-Type: application/json

{
  "title": "How AI agents cut support costs for SMEs",
  "slug": "ai-agents-cut-support-costs",          // optional, made from title
  "category": "ai",                               // engineering | ai | ops
  "summary": "One or two sentences for the card.",
  "meta_description": "Up to ~155 characters for Google.",
  "seo_keywords": "ai agents, customer support, sme",
  "banner_url": "https://…",                      // optional, https only
  "author": "WebFarm Technovate",                 // optional
  "read_time": "6 min read",                      // optional
  "sections": [
    { "subtitle": "Why it matters", "text": "…", "image_url": "" }
  ]
}
```

Response: `201 { "success": true, "id": 12, "slug": "…", "status": "draft" }`.
Errors: `401` bad or missing key, `400` with the invalid fields listed,
`429` more than 10 drafts in 15 minutes.
