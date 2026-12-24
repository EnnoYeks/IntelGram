import Link from "next/link";
import { formatUgxPrice } from "@/lib/money";
import { getPhotoUrl } from "@/lib/r2";
import { createClient } from "@/lib/supabase/server";
import { hasPublicSupabaseEnv } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface FeedListing {
  id: string;
  title: string;
  price_ugx: number;
  area: string;
  photo_key: string | null;
  created_at: string;
}

export default async function HomePage() {
  let userId: string | null = null;
  let listings: FeedListing[] = [];
  let hasShopAccess = false;
  let feedError = false;

  if (hasPublicSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (user) {
        userId = user.id;
        const [listingsResult, staffResult] = await Promise.all([
          supabase
            .from("listings")
            .select("id,title,price_ugx,area,photo_key,created_at")
            .eq("status", "available")
            .not("photo_key", "is", null)
            .neq("photo_key", "")
            .order("created_at", { ascending: false })
            .limit(24),
          supabase.from("staff").select("business_id").eq("user_id", user.id).limit(1)
        ]);

        if (listingsResult.error) {
          feedError = true;
        } else {
          listings = (listingsResult.data ?? []) as FeedListing[];
        }
        hasShopAccess = Boolean(!staffResult.error && staffResult.data?.length);
      }
    } catch {
      feedError = true;
    }
  }

  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-5 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <Link className="flex items-center gap-3" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="IntelGram" className="size-11" height={44} src="/icon.png" width={44} />
          <span className="text-sm font-semibold tracking-[0.2em] text-brand-soft">INTELGRAM</span>
        </Link>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-2">
          <Link
            className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-ink"
            href="/publish"
          >
            Publish a good
          </Link>
          {userId ? (
            <>
              {hasShopAccess ? (
                <Link
                  className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-foreground"
                  href="/dashboard"
                >
                  Back office
                </Link>
              ) : null}
              <form action="/auth/signout" method="post">
                <button
                  className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-foreground"
                  type="submit"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link
              className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-foreground"
              href="/login"
            >
              Sign in
            </Link>
          )}
        </nav>
      </header>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
        Who is selling right now.
      </h1>

      <section aria-labelledby="boutique-heading" className="mt-5 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <p className="text-xs font-semibold tracking-[0.2em] text-brand-soft">BOUTIQUE</p>
        <h2 className="mt-2 text-xl font-semibold text-balance" id="boutique-heading">
          IntelGram Boutique
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted text-pretty">
          Fixed-price goods paid only by verified MTN MoMo. No boutique goods are listed yet.
        </p>
        {hasShopAccess ? (
          <Link
            className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-foreground"
            href="/dashboard"
          >
            Open shop back office
          </Link>
        ) : null}
      </section>

      <section aria-labelledby="feed-heading" className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-balance sm:text-2xl" id="feed-heading">
            Available listings
          </h2>
          {userId && listings.length > 0 ? (
            <p className="text-sm text-muted tabular-nums">
              {listings.length} {listings.length === 1 ? "listing" : "listings"}
            </p>
          ) : null}
        </div>

        {!userId ? (
          <div className="mt-5 rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <p className="max-w-xl text-sm leading-6 text-muted text-pretty">
              Post a photo, UGX price, and public area. Sign in or create a trader account to see
              available listings.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                className="inline-flex min-h-11 items-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-ink"
                href="/login"
              >
                Sign in to browse
              </Link>
              <Link
                className="inline-flex min-h-11 items-center rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-foreground"
                href="/publish"
              >
                Publish a good
              </Link>
            </div>
          </div>
        ) : feedError ? (
          <p
            className="mt-5 rounded-2xl border border-line bg-surface p-5 text-sm text-rose-300"
            role="alert"
          >
            Could not load listings right now. Refresh to try again.
          </p>
        ) : listings.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <p className="text-sm leading-6 text-muted">No goods are listed yet.</p>
            <Link
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-ink"
              href="/publish"
            >
              Publish the first good
            </Link>
          </div>
        ) : (
          <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {listings.map((item) => {
              const photoUrl = getPhotoUrl(item.photo_key);
              return (
                <li
                  className="overflow-hidden rounded-2xl border border-line bg-surface"
                  key={item.id}
                >
                  <div className="aspect-[4/3] w-full bg-background">
                    {photoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        alt={item.title}
                        className="size-full object-cover"
                        loading="lazy"
                        src={photoUrl}
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center px-4 text-center text-xs text-muted">
                        Photo unavailable
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 p-4">
                    <h3 className="truncate text-base font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-lg font-semibold text-brand-soft tabular-nums">
                      {formatUgxPrice(item.price_ugx)}
                    </p>
                    <p className="truncate text-sm text-muted">{item.area}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
