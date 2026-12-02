import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { apiRequest } from "@/lib/api-client";

interface SitemapApiEntry {
  slug: string;
  updatedAt?: string;
}

interface SitemapApiData {
  instructors: SitemapApiEntry[];
  courses: SitemapApiEntry[];
  liveClasses: SitemapApiEntry[];
  podcasts: SitemapApiEntry[];
  placementTests: SitemapApiEntry[];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.siteUrl;
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/courses",
    "/live-classes",
    "/discussions",
    "/podcasts",
    "/placement-tests",
    "/instructors",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  try {
    const data = await apiRequest<SitemapApiData>("/seo/sitemap");
    const dynamicRoutes: MetadataRoute.Sitemap = [
      ...data.instructors.map((i) => ({
        url: `${base}/instructors/${i.slug}`,
        lastModified: i.updatedAt ? new Date(i.updatedAt) : new Date(),
      })),
      ...data.courses.map((c) => ({
        url: `${base}/courses/${c.slug}`,
        lastModified: c.updatedAt ? new Date(c.updatedAt) : new Date(),
      })),
      ...data.liveClasses.map((l) => ({
        url: `${base}/live-classes/${l.slug}`,
        lastModified: l.updatedAt ? new Date(l.updatedAt) : new Date(),
      })),
      ...data.podcasts.map((p) => ({
        url: `${base}/podcasts/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      })),
      ...data.placementTests.map((t) => ({
        url: `${base}/placement-tests/${t.slug}`,
        lastModified: t.updatedAt ? new Date(t.updatedAt) : new Date(),
      })),
    ];

    return [...staticRoutes, ...dynamicRoutes];
  } catch {
    return staticRoutes;
  }
}
