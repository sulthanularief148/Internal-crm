import type { MetadataRoute } from "next";

const siteUrl = "https://webfarmtech.com";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
            },
            {
                userAgent: "Googlebot",
                allow: "/",
            },
        ],

        sitemap: `${siteUrl}/sitemap.xml`,

        host: siteUrl,
    };
}