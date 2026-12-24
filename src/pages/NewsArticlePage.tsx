import { Link, Navigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { formatDate, newsCategories } from "@/content/news";
import { useNews } from "@/services/content";
import { getDivision } from "@/content/divisions";

export default function NewsArticlePage() {
  const { slug } = useParams();
  const { items, loading } = useNews();
  const post = items.find((p) => p.slug === slug);
  if (!post) return loading ? <div className="min-h-[60vh]" aria-busy="true" /> : <Navigate to="/news" replace />;
  const category = newsCategories.find((c) => c.id === post.category)?.label;
  const division = post.divisionId ? getDivision(post.divisionId) : null;

  return (
    <>
      <Seo title={post.title} description={post.excerpt} image={post.coverImage} type="article" />
      <PageHeader
        eyebrow={category ?? "News"}
        title={post.title}
        intro={post.excerpt}
        accent={division?.accent}
        crumbs={[{ label: "News", to: "/news" }, { label: post.title }]}
      >
        <p className="mt-6 text-sm text-white/60">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          {division && <> · {division.name}</>}
        </p>
      </PageHeader>

      <article className="py-16 lg:py-24">
        <div className="container-site max-w-3xl">
          {post.coverImage && <img src={post.coverImage} alt="" className="mb-12 w-full rounded-[6px] object-cover" />}
          <div className="space-y-5 text-[1.08rem] leading-[1.8] text-ink/90">
            {post.body.map((block, i) =>
              block.startsWith("## ") ? (
                <h2 key={i} className="pt-6 text-[1.5rem] font-semibold">{block.slice(3)}</h2>
              ) : (
                <p key={i}>{block}</p>
              ),
            )}
          </div>
          <div className="mt-16 flex flex-col gap-8 border-t border-line pt-10">
            <Link to="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-royal hover:text-electric">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All news
            </Link>
            <div className="rounded-[6px] border border-line bg-mist p-6">
              <h2 className="text-[1.05rem] font-semibold">Get KAFT updates by email</h2>
              <div className="mt-4">
                <NewsletterForm tone="light" />
              </div>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
