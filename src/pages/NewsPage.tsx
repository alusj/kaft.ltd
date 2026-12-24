import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, ImageIcon, Newspaper } from "lucide-react";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { formatDate, newsCategories } from "@/content/news";
import { useNews } from "@/services/content";
import type { NewsCategory, NewsPost } from "@/types/content";

type Filter = "all" | NewsCategory;
const categoryLabel = (id: NewsCategory) => newsCategories.find((c) => c.id === id)?.label ?? id;

export default function NewsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const { items: newsPosts } = useNews();
  const visible = newsPosts.filter((p) => filter === "all" || p.category === filter);
  const [featured, ...rest] = visible;

  return (
    <>
      <Seo title="News & Insights" description="Announcements, division updates, Academy news and insights from KAFT Limited." />
      <PageHeader
        eyebrow="Newsroom"
        title="News & Insights"
        intro="Announcements, updates and perspectives from KAFT and its divisions."
        crumbs={[{ label: "News" }]}
      />

      <section className="py-16 lg:py-24" aria-labelledby="news-title">
        <div className="container-site">
          <h2 id="news-title" className="sr-only">Latest news</h2>
          <FilterTabs
            label="Filter news by category"
            options={[{ id: "all" as Filter, label: "All" }, ...newsCategories]}
            value={filter}
            onChange={setFilter}
          />

          <div className="mt-10" aria-live="polite">
            {featured ? (
              <>
                <FeaturedPost post={featured} />
                {rest.length > 0 && (
                  <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {rest.map((p) => (
                      <li key={p.id}>
                        <PostCard post={p} />
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <EmptyState
                icon={Newspaper}
                title={newsPosts.length === 0 ? "No news has been published yet" : "No posts in this category yet"}
                actions={
                  filter !== "all" ? (
                    <button
                      type="button"
                      onClick={() => setFilter("all")}
                      className="inline-flex h-10 items-center justify-center rounded-[4px] border border-line px-4 text-sm font-medium text-ink hover:border-ink/30"
                    >
                      Show all news
                    </button>
                  ) : undefined
                }
              >
                Announcements and insights from KAFT will appear here. Subscribe below to hear about them first.
              </EmptyState>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-mist py-20" aria-labelledby="topics-title">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-royal">What we'll cover</p>
            <h2 id="topics-title" className="mt-4 text-[1.8rem] font-semibold leading-tight">Topics in our newsroom</h2>
            <div className="mt-8 rounded-[6px] border border-line bg-white p-6">
              <h3 className="text-[1.05rem] font-semibold">Get KAFT updates by email</h3>
              <p className="mt-1.5 text-sm">Occasional updates only. Unsubscribe at any time.</p>
              <div className="mt-5">
                <NewsletterForm tone="light" />
              </div>
            </div>
          </div>
          <ul className="grid gap-px self-start overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:col-span-7">
            {newsCategories.map((c) => (
              <li key={c.id} className="bg-white p-7">
                <h3 className="text-[1.05rem] font-semibold">{c.label}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function Cover({ post, className }: { post: NewsPost; className: string }) {
  return post.coverImage ? (
    <img src={post.coverImage} alt="" loading="lazy" decoding="async" className={`${className} w-full object-cover`} />
  ) : (
    <div className={`${className} flex items-center justify-center bg-mist text-muted`}>
      <ImageIcon className="h-8 w-8 opacity-40" strokeWidth={1.25} aria-hidden="true" />
    </div>
  );
}

function Meta({ post }: { post: NewsPost }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <span className="eyebrow text-royal">{categoryLabel(post.category)}</span>
      <time dateTime={post.publishedAt} className="text-muted">{formatDate(post.publishedAt)}</time>
    </p>
  );
}

function FeaturedPost({ post }: { post: NewsPost }) {
  return (
    <article className="group relative grid overflow-hidden rounded-[6px] border border-line bg-white lg:grid-cols-2">
      <Cover post={post} className="aspect-[16/10] lg:aspect-auto lg:h-full" />
      <div className="flex flex-col justify-center p-8 lg:p-12">
        <Meta post={post} />
        <h3 className="mt-4 text-[1.6rem] font-semibold leading-tight lg:text-[2rem]">
          <Link to={`/news/${post.slug}`} className="after:absolute after:inset-0 hover:text-royal">
            {post.title}
          </Link>
        </h3>
        <p className="mt-4 leading-relaxed">{post.excerpt}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-royal">
          Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

function PostCard({ post }: { post: NewsPost }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[6px] border border-line bg-white transition-shadow hover:shadow-[0_24px_48px_-32px_rgb(7_26_43/0.4)]">
      <Cover post={post} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col p-6">
        <Meta post={post} />
        <h3 className="mt-3 text-lg font-semibold leading-snug">
          <Link to={`/news/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-royal">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed">{post.excerpt}</p>
      </div>
    </article>
  );
}
