"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { POST_CATEGORIES, type PostCategory } from "@/lib/postCategories";
import type { Dict } from "@/lib/dict/en";

/**
 * The /learn index: articles shelved by subject, a topic menu, and a search box.
 *
 * It replaced one undifferentiated grid of large cards, which at fifty articles
 * was a page nobody could scan and gave no way to find "the one about deposits".
 *
 * Everything is in the server-rendered HTML: with no topic chosen every section
 * and every article link is present (rows past the first few are hidden with
 * CSS, not left out), so search engines and readers without JS get the whole
 * index. Choosing a topic or typing only narrows what is shown.
 *
 * The chosen topic lives in the URL hash (#sports), so a link to one shelf can
 * be shared and Back returns to it. A path segment was not an option:
 * /learn/<slug> is an article.
 */

export type IndexPost = {
  slug: string;
  title: string;
  description: string;
  lead: string;
  tag: string;
  category: PostCategory;
  readingMinutes: number;
  publishedAt: string;
};

type T = Dict["learn"];
const PREVIEW = 5;

/** Persian text is typed with either Arabic or Persian yeh/kaf and with or without the half-space. */
const fold = (s: string) =>
  s
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[‌‏‎]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export function LearnIndex({ posts, t, locale }: { posts: IndexPost[]; t: T; locale: string }) {
  const [cat, setCat] = useState<PostCategory | "all">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});

  // Topic <-> URL hash.
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      setCat((POST_CATEGORIES as readonly string[]).includes(h) ? (h as PostCategory) : "all");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const choose = (c: PostCategory | "all") => {
    setCat(c);
    const url = c === "all" ? window.location.pathname + window.location.search : `#${c}`;
    window.history.replaceState(null, "", url);
  };

  const fa = locale === "fa";
  const n = (v: number) => (fa ? v.toLocaleString("fa-IR") : String(v));
  const day = (iso: string) => {
    const d = new Date(`${iso}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
  };

  const byCat = useMemo(() => {
    const m = new Map<PostCategory, IndexPost[]>();
    for (const c of POST_CATEGORIES) m.set(c, []);
    for (const p of posts) m.get(p.category)?.push(p);
    return m;
  }, [posts]);
  const cats = POST_CATEGORIES.filter((c) => (byCat.get(c)?.length ?? 0) > 0);

  const query = fold(q);
  const found = useMemo(() => {
    if (!query) return null;
    const words = query.split(" ");
    return posts.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      const hay = fold(`${p.title} ${p.description} ${p.tag}`);
      return words.every((w) => hay.includes(w));
    });
  }, [posts, query, cat]);

  const meta = (p: IndexPost) => (
    <span className="flex shrink-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[var(--faint)]">
      <span className="font-mono tracking-[0.08em] text-[var(--accent)]">{p.tag}</span>
      <span>
        {n(p.readingMinutes)} {t.minShort}
      </span>
      <span>{day(p.publishedAt)}</span>
    </span>
  );

  const row = (p: IndexPost, hidden = false) => (
    <li key={p.slug} className={hidden ? "hidden" : undefined}>
      <Link
        href={`/learn/${p.slug}`}
        className="group flex flex-col gap-1.5 border-t border-[var(--line)] py-4 text-[var(--ink)] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] leading-snug font-semibold tracking-[-0.01em] group-hover:text-[var(--accent)]">{p.title}</span>
          <span className="mt-1 line-clamp-2 block text-[13px] leading-relaxed text-[var(--text2)] sm:line-clamp-1">{p.description}</span>
        </span>
        {meta(p)}
      </Link>
    </li>
  );

  const tint = "color-mix(in srgb, var(--accent) 13%, transparent)";
  const menuItem = (key: PostCategory | "all", label: string, count: number) => {
    const on = cat === key;
    return (
      <button
        key={key}
        type="button"
        aria-pressed={on}
        onClick={() => choose(key)}
        className="flex shrink-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-start text-[13px] font-semibold whitespace-nowrap lg:w-full lg:border-transparent lg:py-2.5"
        style={{
          background: on ? tint : "transparent",
          borderColor: on ? "var(--accent)" : undefined,
          color: on ? "var(--accent)" : "var(--text2)",
        }}
      >
        <span>{label}</span>
        <span className="text-[11px] font-medium text-[var(--faint)]">{n(count)}</span>
      </button>
    );
  };

  const latest = posts.slice(0, 3);
  const showLatest = cat === "all" && !found;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-14">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-[var(--faint)]">{t.countLine.replace("{n}", n(posts.length)).replace("{c}", n(cats.length))}</p>
        <div className="relative w-full sm:w-[300px]">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchLabel}
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-2.5 text-[14px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)] focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label={t.topicsLabel} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="mb-2 hidden px-3.5 text-[11px] font-semibold tracking-[0.08em] text-[var(--faint)] uppercase lg:block">{t.topicsLabel}</div>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0">
            {menuItem("all", t.all, posts.length)}
            {cats.map((c) => menuItem(c, t.categories[c].name, byCat.get(c)!.length))}
          </div>
        </nav>

        <div className="min-w-0">
          {found ? (
            <section>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <h2 className="text-[15px] font-bold text-[var(--ink)]">{t.results.replace("{n}", n(found.length))}</h2>
                <button type="button" onClick={() => setQ("")} className="text-[13px] font-semibold text-[var(--accent)]">
                  {t.clearSearch}
                </button>
              </div>
              {found.length ? (
                <ul className="border-b border-[var(--line)]">{found.map((p) => row(p))}</ul>
              ) : (
                <p className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-8 text-center text-[14px] text-[var(--text2)]">{t.noResults}</p>
              )}
            </section>
          ) : (
            <div className="flex flex-col gap-11">
              {showLatest && (
                <section>
                  <h2 className="mb-3 text-[13px] font-semibold tracking-[0.06em] text-[var(--faint)] uppercase">{t.latest}</h2>
                  <ul className="grid gap-3 md:grid-cols-3">
                    {latest.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={`/learn/${p.slug}`}
                          className="flex h-full flex-col gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 text-[var(--ink)] hover:border-[var(--accent)]"
                        >
                          <span className="text-[11px] font-semibold text-[var(--accent)]">{t.categories[p.category].name}</span>
                          <span className="text-[16px] leading-snug font-bold tracking-[-0.01em]">{p.title}</span>
                          <span className="hidden text-[13px] leading-relaxed text-[var(--text2)] md:line-clamp-3">{p.description}</span>
                          <span className="mt-auto pt-1">{meta(p)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {cats
                .filter((c) => cat === "all" || cat === c)
                .map((c) => {
                  const list = byCat.get(c)!;
                  const all = cat === c || open[c] || list.length <= PREVIEW + 1;
                  return (
                    <section key={c} id={`topic-${c}`}>
                      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h2 className="text-[21px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                          {t.categories[c].name} <span className="ms-1 text-[13px] font-medium text-[var(--faint)]">{n(list.length)}</span>
                        </h2>
                        <p className="text-[13px] text-[var(--text2)]">{t.categories[c].blurb}</p>
                      </div>
                      <ul className="border-b border-[var(--line)]">{list.map((p, i) => row(p, !all && i >= PREVIEW))}</ul>
                      {cat === "all" && list.length > PREVIEW + 1 && (
                        <button
                          type="button"
                          onClick={() => setOpen((o) => ({ ...o, [c]: !o[c] }))}
                          aria-expanded={!!open[c]}
                          className="mt-3 text-[13px] font-semibold text-[var(--accent)]"
                        >
                          {open[c] ? t.showLess : t.showAll.replace("{n}", n(list.length))}
                        </button>
                      )}
                    </section>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
