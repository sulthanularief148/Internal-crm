import type { MetadataRoute } from "next";
import { services } from "@/data/servicesData";
import { getPool } from "@/lib/db";

const siteUrl = "https://webfarmtech.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dynamicServices = services.map((s) => ({
    url: `${siteUrl}/services/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const staticRoutes = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 1.0,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
    ...dynamicServices,
  ];

  // Fetch dynamic blogs from the database for SEO
  try {
    const pool = getPool();
    if (pool) {
      const [rows] = await pool.query<any[]>('SELECT slug, created_at FROM blogs');
      
      const dynamicBlogs = rows.map((blog: any) => ({
        url: `${siteUrl}/insights/${blog.slug}`,
        lastModified: new Date(blog.created_at || Date.now()),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));

      return [...staticRoutes, ...dynamicBlogs];
    }
  } catch (error) {
    console.error('Failed to generate dynamic blog sitemap:', error);
  }

  return staticRoutes;
}
