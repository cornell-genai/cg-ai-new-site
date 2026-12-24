import type { Metadata } from "next";
import Footer from "@/components/Footer";
import ProjectsField from "@/components/work/ProjectsField";
import ProjectsIndex from "@/components/work/ProjectsIndex";
import { POSTS } from "@/lib/work";

export const metadata: Metadata = {
    title: "Projects",
    description: "Research, client software, products, and members' own projects from Cornell GenAI.",
};

export default function ProjectsPage() {
    return (
        <>
            <main id="main-content" tabIndex={-1} className="relative min-h-svh overflow-clip pb-16">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] md:h-[500px]">
                    <ProjectsField />
                </div>

                <div className="safe-gutters [--gutter:1.25rem] relative mx-auto max-w-[80rem] pt-32 md:[--gutter:2rem] md:pt-44">
                    <header className="max-w-3xl">
                        <h1 className="text-balance text-[clamp(3.25rem,8vw,6.25rem)] font-medium leading-[0.9] tracking-[-0.045em] text-fg">
                            Projects
                        </h1>
                        <p className="mt-5 max-w-xl text-[clamp(1.08rem,1.45vw,1.3rem)] leading-[1.45] text-bone-2">
                            Research, production systems for partner organizations, and tools built by members at Cornell.
                        </p>
                    </header>

                    <ProjectsIndex posts={POSTS} />
                </div>
            </main>
            <Footer />
        </>
    );
}
