import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteChrome } from "@/components/site/Chrome";
import { getAllPosts } from "@/lib/posts";
import { LearnIndex, type IndexPost } from "@/components/site/LearnIndex";
import { isLocale } from "@/lib/i18n";
import { getDict } from "@/lib/dict";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return {
    title: t.learn.metaTitle,
    description: t.learn.metaDescription,
    alternates: { canonical: "/learn" },
  };
}

export default async function LearnPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);

  const posts = await getAllPosts(lang);
  // Only what the index shows: the full records carry FAQs and headings.
  const index: IndexPost[] = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description || p.lead,
    lead: p.lead,
    tag: p.tag,
    category: p.category,
    readingMinutes: p.readingMinutes,
    publishedAt: p.publishedAt,
  }));

  return (
    <SiteChrome lang={lang}>
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-7">
        <h1 className="text-[clamp(28px,5vw,44px)] font-bold tracking-[-0.03em]">
          {t.learn.h1}
        </h1>
        <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-[var(--text2)]">
          {t.learn.lead}
        </p>
      </div>

      <LearnIndex posts={index} t={t.learn} locale={lang} />
    </SiteChrome>
  );
}
