import Link from "next/link";
import Plate from "./Plate";
import { type Post } from "@/lib/work";
import { cn } from "@/lib/utils";

function Meta({ post }: { post: Post }) {
    return (
        <p className="text-[13px] font-medium tracking-[0.01em] text-bone-2">
            {post.partner} / {post.when}
        </p>
    );
}

function Authors({ team }: { team: string[] }) {
    const shown = team.length <= 3 ? team.join(", ") : `${team.slice(0, 2).join(", ")} + ${team.length - 2} others`;
    return <p className="mt-3 text-[13.5px] text-bone-2/80">{shown}</p>;
}

function SplitFeature({
    post,
    reverse = false,
    eager = false,
}: {
    post: Post;
    reverse?: boolean;
    eager?: boolean;
}) {
    return (
        <Link
            href={`/projects/${post.slug}/`}
            className="group grid gap-7 md:grid-cols-12 md:items-end md:gap-10"
        >
            <Plate
                src={post.banner}
                eager={eager}
                className={cn("md:col-span-7 lg:col-span-8", reverse && "md:order-2")}
            />
            <div className={cn("md:col-span-5 lg:col-span-4", reverse && "md:order-1")}>
                <Meta post={post} />
                <h2 className="mt-3 text-balance text-[clamp(1.85rem,2.9vw,2.6rem)] font-normal leading-[1.08] tracking-[-0.025em] text-fg transition-colors duration-200 group-hover:text-red">
                    {post.title}
                </h2>
                <p className="mt-3.5 text-[15.5px] leading-[1.55] text-bone-2">{post.dek}</p>
                <Authors team={post.team} />
                <p className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-medium text-fg">
                    Read write-up
                    <span aria-hidden="true" className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-1">
                        →
                    </span>
                </p>
            </div>
        </Link>
    );
}

function Card({
    post,
    compact = false,
    className,
}: {
    post: Post;
    compact?: boolean;
    className?: string;
}) {
    return (
        <Link href={`/projects/${post.slug}/`} className={cn("group flex flex-col", className)}>
            <Plate src={post.banner} />
            <div className="mt-5 flex flex-1 flex-col">
                <Meta post={post} />
                <h3
                    className={cn(
                        "mt-2.5 text-balance font-normal leading-[1.15] tracking-[-0.022em] text-fg transition-colors duration-200 group-hover:text-red",
                        compact ? "text-[clamp(1.28rem,1.6vw,1.5rem)]" : "text-[clamp(1.5rem,2.1vw,1.9rem)]",
                    )}
                >
                    {post.title}
                </h3>
                <p className={cn("mt-2.5 text-bone-2", compact ? "text-[14.5px] leading-[1.55]" : "max-w-[38rem] text-[15.5px] leading-[1.55]")}>
                    {post.dek}
                </p>
                <Authors team={post.team} />
            </div>
        </Link>
    );
}

// Asymmetric editorial layout: alternates wide features, 7/5 pairs, and a
// 3-column strip so the archive has visual rhythm instead of a flat grid.
export default function ProjectsIndex({ posts }: { posts: Post[] }) {
    const [p0, p1, p2, p3, p4, p5, p6, p7, p8, ...extra] = posts;

    return (
        <div className="mt-14 space-y-20 md:mt-20 md:space-y-28">
            {p0 && <SplitFeature post={p0} eager />}

            {(p1 || p2) && (
                <div className="grid gap-12 md:grid-cols-12 md:items-start md:gap-10">
                    {p1 && <Card post={p1} className="md:col-span-7" />}
                    {p2 && <Card post={p2} className="md:col-span-5 md:pt-12" />}
                </div>
            )}

            {(p3 || p4 || p5) && (
                <div className="grid gap-12 md:grid-cols-3 md:gap-8">
                    {p3 && <Card post={p3} compact />}
                    {p4 && <Card post={p4} compact />}
                    {p5 && <Card post={p5} compact />}
                </div>
            )}

            {(p6 || p7) && (
                <div className="grid gap-12 md:grid-cols-12 md:items-start md:gap-10">
                    {p6 && <Card post={p6} className="md:col-span-5 md:pt-10" />}
                    {p7 && <Card post={p7} className="md:col-span-7" />}
                </div>
            )}

            {p8 && <SplitFeature post={p8} reverse />}

            {extra.length > 0 && (
                <div className="grid gap-12 md:grid-cols-2 md:gap-10">
                    {extra.map((post) => (
                        <Card key={post.slug} post={post} />
                    ))}
                </div>
            )}
        </div>
    );
}
