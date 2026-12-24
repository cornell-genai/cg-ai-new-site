import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Plate from "@/components/work/Plate";
import PostToc from "@/components/work/PostToc";
import Blocks, { slugify } from "@/components/work/Blocks";
import { POSTS } from "@/lib/work";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
    return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { slug } = await params;
    const post = POSTS.find((p) => p.slug === slug);
    return post ? { title: post.title, description: post.dek, openGraph: { images: [post.banner] } } : {};
}

function estimateMinutes(post: (typeof POSTS)[number]) {
    const words = post.body
        .map((b) => {
            if (typeof b === "string") return b;
            if ("h" in b) return b.h;
            if ("list" in b) return b.list.join(" ");
            if ("rows" in b) return b.rows.map((r) => `${r.label} ${r.body}`).join(" ");
            if ("quote" in b) return b.quote;
            return "";
        })
        .join(" ")
        .trim()
        .split(/\s+/).length;
    return Math.max(2, Math.round(words / 220));
}

export default async function PostPage({ params }: Params) {
    const { slug } = await params;
    const i = POSTS.findIndex((p) => p.slug === slug);
    if (i < 0) notFound();
    const post = POSTS[i];
    const next = [POSTS[(i + 1) % POSTS.length], POSTS[(i + 2) % POSTS.length]];
    const tocItems = post.body.flatMap((b) => (typeof b === "object" && "h" in b ? [{ id: slugify(b.h), title: b.h }] : []));
    const readMins = estimateMinutes(post);

    return (
        <>
            <main id="main-content" tabIndex={-1} className="safe-gutters [--gutter:1.25rem] mx-auto max-w-[80rem] pb-16 pt-32 md:[--gutter:2rem] md:pt-40">
                <article>
                    <header className="max-w-[60rem]">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px] font-medium text-bone-2">
                            <Link href="/projects/" className="transition-colors hover:text-fg">Projects</Link>
                            <span aria-hidden className="text-bone/35">/</span>
                            <span className="text-bone/80">{post.partner}</span>
                            <span aria-hidden className="text-bone/35">-</span>
                            <span>{post.when}</span>
                            <span aria-hidden className="text-bone/35">-</span>
                            <span>{readMins} min read</span>
                        </div>

                        <h1 className="mt-7 text-balance text-[clamp(2.5rem,5.3vw,4.5rem)] font-normal leading-[1.04] tracking-[-0.028em] text-fg">
                            {post.title}
                        </h1>
                        <p className="mt-6 max-w-[44rem] text-[clamp(1.1rem,1.45vw,1.3rem)] leading-[1.5] text-bone/70">
                            {post.dek}
                        </p>
                    </header>

                    <Plate src={post.banner} eager className="mt-10 md:mt-12" />

                    <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-12">
                        <aside className="md:col-span-3">
                            <div className="space-y-9 md:sticky md:top-28">
                                <PostToc items={tocItems} />

                                <div>
                                    <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-bone-2">Built by</p>
                                    <ul className="mt-3 space-y-1.5 text-[14.5px] text-bone/75">
                                        {post.team.map((t) => <li key={t}>{t}</li>)}
                                    </ul>
                                </div>

                                {post.stack && post.stack.length > 0 && (
                                    <div>
                                        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-bone-2">Stack</p>
                                        <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-bone/75">
                                            {post.stack.map((s) => (
                                                <li key={s}>{s}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </aside>

                        <div className="min-w-0 md:col-span-9">
                            <Blocks blocks={post.body} accent={post.accent} />
                        </div>
                    </div>
                </article>

                <section aria-label="Keep reading" className="mt-28 md:mt-36">
                    <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-bone-2">Keep reading</p>
                    <div className="mt-7 grid gap-x-10 gap-y-14 md:grid-cols-2">
                        {next.map((p) => (
                            <Link key={p.slug} href={`/projects/${p.slug}/`} className="group block">
                                <Plate src={p.banner} />
                                <p className="mt-5 text-[13px] font-medium text-bone-2">
                                    {p.partner} / {p.when}
                                </p>
                                <p className="mt-2 font-serif text-balance text-[23px] font-normal leading-tight tracking-[-0.02em] text-fg transition-colors duration-200 group-hover:text-red">
                                    {p.title}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
