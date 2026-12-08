import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "WebFarm Technovate Admin",
        short_name: "WebFarm",

        description:
            "Internal admin for webfarmtech.com: blogs, leads and subscribers.",

        start_url: "/",

        display: "standalone",

        background_color: "#050816",

        theme_color: "#050816",

        orientation: "portrait",

        lang: "en",

        categories: [
            "technology",
            "business",
            "software",
            "productivity"
        ],

        icons: [
            {
                src: "/icon-192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icon-512.png",
                sizes: "512x512",
                type: "image/png",
            },
            {
                src: "/apple-touch-icon.png",
                sizes: "180x180",
                type: "image/png",
            },
        ],
    };
}