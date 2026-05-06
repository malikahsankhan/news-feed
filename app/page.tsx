import RefreshButton from "./refresh-button";

type NewsArticle = {
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  source: { name: string };
  author: string | null;
  publishedAt: string;
};

type NewsResponse = {
  status: string;
  message?: string;
  articles: NewsArticle[];
};

async function getNews(): Promise<NewsArticle[]> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    throw new Error("Missing NEWS_API_KEY in environment variables.");
  }

  const params = new URLSearchParams({
    country: "us",
    category: "business",
  });

  const res = await fetch(`https://newsapi.org/v2/top-headlines?${params.toString()}`, {
    headers: {
      "X-Api-Key": apiKey,
    },
    next: { revalidate: 300 },
  });

  const data = (await res.json()) as NewsResponse;

  if (!res.ok || data.status !== "ok") {
    throw new Error(data.message || "Failed to fetch news.");
  }

  return data.articles ?? [];
}

export default async function Home() {
  let articles: NewsArticle[] = [];
  let errorMessage = "";

  try {
    articles = await getNews();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Something went wrong.";
  }

  const [featured, ...rest] = articles;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-10 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-8 shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-indigo-100">
                Daily Brief
              </p>
              <h1 className="mt-3 text-3xl font-bold leading-tight md:text-5xl">
                News Feed Landing Page
              </h1>
              <p className="mt-4 max-w-2xl text-sm text-indigo-100 md:text-base">
                Stay updated with latest headlines from around the world.
              </p>
            </div>
            <RefreshButton />
          </div>
        </div>

        {errorMessage ? (
          <div className="rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-red-200">
            {errorMessage}
          </div>
        ) : null}

        {!errorMessage && featured ? (
          <article className="mb-8 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg">
            <div className="grid md:grid-cols-2">
              <img
                src={featured.urlToImage || "https://via.placeholder.com/800x500?text=No+Image"}
                alt={featured.title}
                className="h-64 w-full object-cover md:h-full"
              />
              <div className="p-6">
                <p className="text-xs uppercase tracking-wide text-indigo-300">
                  Featured Story
                </p>
                <h2 className="mt-2 text-2xl font-bold leading-snug">{featured.title}</h2>
                <p className="mt-3 text-sm text-slate-300">
                  {featured.description || "Read the full story for more details."}
                </p>
                <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
                  <span>{featured.source?.name || "Unknown source"}</span>
                  <span>{new Date(featured.publishedAt).toLocaleDateString()}</span>
                </div>
                <a
                  href={featured.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-block rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
                >
                  Read Full Article
                </a>
              </div>
            </div>
          </article>
        ) : null}

        {!errorMessage && rest.length > 0 ? (
          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((article) => (
              <article
                key={`${article.url}-${article.publishedAt}`}
                className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-md"
              >
                <img
                  src={article.urlToImage || "https://via.placeholder.com/600x400?text=No+Image"}
                  alt={article.title}
                  className="h-44 w-full object-cover"
                />
                <div className="p-4">
                  <p className="text-xs uppercase tracking-wide text-indigo-300">
                    {article.source?.name || "News"}
                  </p>
                  <h3 className="mt-2 line-clamp-2 text-lg font-semibold">{article.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-300">
                    {article.description || "No description available."}
                  </p>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-block text-sm font-medium text-indigo-300 transition hover:text-indigo-200"
                  >
                    Read more -
                  </a>
                </div>
              </article>
            ))}
          </section>
        ) : null}
      </section>
    </main>
  );
}