import Link from "next/link";
import Life from "@/components/Life";
import Footer from "@/components/Footer";
import TeamShowcase from "@/components/TeamShowcase";
import { ClientStack, OpenSourceStack, ProjectIcons } from "@/components/Inline";
import { GITHUB_URL, MEMBER_COUNT } from "@/lib/data";
import Mark from "@/components/Mark";

export default function Home() {
    return (
        <>
            <main id="main-content" tabIndex={-1}>
                <section className="relative h-svh min-h-[600px] overflow-hidden">
                    <Life />

                    {/* Centred lockup, mark to the left, tagline below: life never grows over them. The
                        mark's slot is whole cells (11 tall, 10 wide for the logo's 0.85 aspect) and Life reads
                        its size from here; it is centred on the wordmark. Below lg the wordmark stacks onto two lines. */}
                    <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center px-5 pt-16">
                        <h1 className="flex items-center justify-center gap-[calc(var(--swarm-cell,12px)*1.4)]">
                            <span data-swarm-mark aria-hidden className="block h-[calc(var(--swarm-cell,12px)*11)] w-[calc(var(--swarm-cell,12px)*10)] shrink-0"><Mark className="life-mark h-full w-full" /></span>
                            <span
                                data-swarm-avoid
                                className="-mb-[0.06em] block text-[calc(var(--swarm-cell,12px)*5.6)] font-medium leading-[0.8] tracking-[-0.045em] text-fg lg:whitespace-nowrap lg:text-[calc(var(--swarm-cell,12px)*11.5)]"
                            >
                                Cornell <br className="lg:hidden" />
                                GenAI
                            </span>
                        </h1>
                        <p data-swarm-avoid className="mt-[calc(var(--swarm-cell,12px)*2.5)] text-center text-[clamp(1.05rem,1.65vw,1.4rem)] font-medium tracking-[-0.02em] text-bone/70">
                            Building at the frontier of AI.
                        </p>
                    </div>
                </section>

                <div className="safe-gutters overflow-clip [--gutter:1.75rem] md:[--gutter:8vw]">
                    <section aria-labelledby="people-heading" className="pt-20 md:pt-32">
                        <div className="mx-auto max-w-3xl text-center">
                            <h2 id="people-heading" className="text-[clamp(1.85rem,3.8vw,3.15rem)] font-medium leading-[1.12] tracking-[-0.035em] text-fg">
                                {MEMBER_COUNT} members across engineering, research, and business.
                            </h2>
                        </div>
                        <TeamShowcase />
                    </section>

                    <section aria-labelledby="work-heading" className="mx-auto max-w-[1140px] py-24 md:py-36">
                        <h2 id="work-heading" className="max-w-[48rem] text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.1] tracking-[-0.038em] text-fg">
                            A Cornell student organization building generative AI systems from research to production.
                        </h2>

                        <div className="mt-14 grid gap-10 md:mt-16 md:grid-cols-3 md:gap-12">
                            <div>
                                <div className="text-[32px] leading-none">
                                    <ClientStack />
                                </div>
                                <h3 className="mt-6 text-[22px] font-medium leading-[1.2] tracking-[-0.025em] text-fg">
                                    <Link href="/projects" className="underline decoration-red/80 decoration-[0.08em] underline-offset-[0.22em] transition-colors duration-200 hover:text-red">
                                        Client engineering
                                    </Link>
                                </h3>
                                <p className="mt-3 text-[16px] leading-[1.6] text-bone-2">
                                    Shipping agents and workflow automations that corporate partners run in production.
                                </p>
                            </div>

                            <div>
                                <div className="text-[32px] leading-none">
                                    <ProjectIcons />
                                </div>
                                <h3 className="mt-6 text-[22px] font-medium leading-[1.2] tracking-[-0.025em] text-fg">
                                    <Link href="/projects" className="underline decoration-red/80 decoration-[0.08em] underline-offset-[0.22em] transition-colors duration-200 hover:text-red">
                                        Applied AI and research
                                    </Link>
                                </h3>
                                <p className="mt-3 text-[16px] leading-[1.6] text-bone-2">
                                    From agents for long-horizon tasks to empirical studies and systems that act in the real world.
                                </p>
                            </div>

                            <div>
                                <div className="text-[32px] leading-none">
                                    <OpenSourceStack />
                                </div>
                                <h3 className="mt-6 text-[22px] font-medium leading-[1.2] tracking-[-0.025em] text-fg">
                                    <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-red/80 decoration-[0.08em] underline-offset-[0.22em] transition-colors duration-200 hover:text-red">
                                        Open source
                                    </a>
                                </h3>
                                <p className="mt-3 text-[16px] leading-[1.6] text-bone-2">
                                    Public tools, memory systems, and contributions shipped back to the broader AI community.
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </main>

            <Footer />
        </>
    );
}
