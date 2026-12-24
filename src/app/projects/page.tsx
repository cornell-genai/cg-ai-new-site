import type { Metadata } from "next";
import Footer from "@/components/Footer";
import ProjectsField from "@/components/work/ProjectsField";
import ProjectsIndex from "@/components/work/ProjectsIndex";
import { POSTS } from "@/lib/work";

export const metadata: Metadata = {
    title: "Projects",
    description: "Research, production client systems, and open-source engineering from Cornell GenAI.",
};

export default function ProjectsPage() {
    return (
        <>
            <main id="main-content" tabIndex={-1} className="relative min-h-svh overflow-clip pb-16">
                {/* Interactive cursor dot-matrix dissolves seamlessly behind the header */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] md:h-[520px]">
                    <ProjectsField />
                </div>

                <div className="safe-gutters [--gutter:1.25rem] relative mx-auto max-w-[80rem] pt-32 md:[--gutter:2rem] md:pt-44">
                    <header className="max-w-3xl">
                        <h1 className="text-balance text-[clamp(3.25rem,8vw,6.25rem)] font-medium leading-[0.9] tracking-[-0.055em] text-fg">
                            Projects
                        </h1>
                        <p className="mt-5 max-w-xl text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.45] text-bone-2">
                            Empirical research, production systems for partner teams, and engineering tools built at Cornell.
                        </p>
                    </header>

                    <ProjectsIndex posts={POSTS} />
                </div>
            </main>
            <Footer />
        </>
    );
}
