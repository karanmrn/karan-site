import type { Metadata } from "next";
import Link from "next/link";
import { Cover } from "@/components/world/Cover";
import { Badge } from "@/components/Badge";

import { getWritingPosts } from "@/lib/writing";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Writing notes on data engineering, AI systems, analytics platforms, and experimentation.",
};

export default async function WritingPage() {
  const posts = await getWritingPosts();

  return (
    <main className="frame inner essays" id="main-content">
      <h1>Writing</h1>
      <div className="mt-10 space-y-4">
        {posts.map((post, i) => (
          <Link
            key={post.slug}
            href={`/writing/${post.slug}`}
            className="book-link block rounded-md border border-line bg-panel p-5 transition hover:border-muted hover:bg-panel-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <div className="book" aria-hidden="true">
              <Cover index={[5, 3, 4, 1, 0, 7, 6][i % 7]} title="Notes" />
            </div>
            <div>
              <p className="text-sm text-accent-soft">{post.date}</p>
              <h2 className="mt-3 text-xl font-semibold text-foreground">
                {post.title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                {post.summary}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
