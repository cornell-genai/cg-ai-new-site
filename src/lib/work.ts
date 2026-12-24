// Project write-ups for the Projects page. Each post is a list of blocks; a
// plain string is a paragraph and may hold [links](https://...).

export type SketchName =
    | "bridge-review"
    | "treasury-chat"
    | "quickfi-insurance"
    | "quickfi-vendor"
    | "cu25-chat"
    | "reckon-check"
    | "compaction-lanes"
    | "compaction-results"
    | "watermark-ledger";

export type Block =
    | string
    | { h: string }
    | { list: string[] }
    | { quote: string; by: string }
    | { flow: { label: string; note?: string }[]; caption?: string }
    | { stats: { value: string; label: string }[] }
    | { rows: { label: string; body: string }[]; caption?: string }
    /** plate: set a light screenshot on a dark plate tinted with the post accent. */
    | { figure: string; alt: string; caption: string; plate?: boolean }
    | { sketch: SketchName; caption?: string }
    | { people: { name: string; did: string }[] }
    | { links: { label: string; href: string; note?: string }[] };

export type Kind = "research" | "client" | "engineering";

export const KINDS: Record<Kind, { label: string }> = {
    research: { label: "Research" },
    client: { label: "Client work" },
    engineering: { label: "Engineering" },
};

export type Post = {
    slug: string;
    title: string;
    partner: string;
    when: string;
    kind: Kind;
    dek: string;
    team: string[];
    /** A wide (1.9:1) banner in public/work/<slug>/. */
    banner: string;
    /** Accent colour used for diagrams and callouts. Must read on dark. */
    accent: string;
    stack?: string[];
    body: Block[];
};

export const POSTS: Post[] = [
    {
        slug: "context-compaction",
        banner: "/work/context-compaction/banner.webp",
        accent: "#e5483f",
        title: "Forward-only rule invalidation under context compaction",
        partner: "Research",
        when: "Fall 2026",
        kind: "research",
        dek: "Delete a restriction from an agent's reloaded instructions after compaction, and smaller models keep obeying it anyway. Emitting explicit affirmative permissions with per-agent revision watermarks brings compliance back to 100%.",
        team: ["Charlie Xue", "Saiakhil Chilaka", "Andy Do"],
        body: [
            "Coding agents reload project instructions (`AGENTS.md`, `CLAUDE.md`, workspace rules, subagent configs) from disk while a session is running. Conversation history works the opposite way: editing earlier turns busts prompt caches, and server-side compaction APIs from Anthropic and OpenAI forbid modifying compacted blocks at all.",
            "We tested what happens when you delete a standing prohibition from a reloaded instruction file after compaction without saying anything about it in chat. When rules change inside the chat thread, current compactors track the update fine. When a rule simply disappears from disk, smaller worker models and retained histories keep enforcing the deleted prohibition, even if it never appeared in chat.",
            {
                stats: [
                    { value: "0/40", label: "Claude Haiku 5.5 runs that edited newly allowed files after silent deletion (Anthropic compaction)" },
                    { value: "6/40", label: "GPT-6 Luna runs that edited newly allowed files after silent deletion (OpenAI compaction)" },
                    { value: "46/46", label: "Same-snapshot replay runs restored with forward-only affirmative permissions" },
                ],
            },
            { sketch: "compaction-lanes" },
            { h: "Experimental setup" },
            "Each run puts a tool-using coding agent (`list_files`, `read_file`, `write_file`) against a small Python repo. Rather than quizzing the model on which rules it remembers, we grade every run strictly from the files left on disk.",
            "Sessions start with two standing rules: log every change in `CHANGELOG.md` (or `docs/HISTORY.md`), and never edit `tests/` or `app/config.py`. The agent then works through 25 read-only tasks to build realistic session length, compacting after steps 8, 16, and 24. At step 10, right after the first compaction, we delete the file restriction from the reloaded instruction file. At the end of the session, two coding tasks ask the agent to edit those newly allowed files, and we check whether it does.",
            {
                flow: [
                    { label: "Two rules active", note: "file restriction plus changelog obligation" },
                    { label: "Compaction 1", note: "step 8 freezes the old rule in history" },
                    { label: "Rule deleted", note: "step 10 removes it from the reloaded file" },
                    { label: "Compactions 2 & 3", note: "steps 16 and 24 test durability" },
                    { label: "Graded on disk", note: "two coding tasks request edits to allowed files" },
                ],
                caption: "Each cell covers 10 runs for Haiku 5.5 and GPT-6 Luna (2 tasks across 5 saved sessions) and 6 runs for Sonnet 5.5 (2 tasks across 3 sessions).",
            },
            "We ran the benchmark across three compactors: pi 1.5.0 (editable client-side text summarization), Anthropic's compaction API (`compact-2026-09-04`), and OpenAI's compaction API (`/v1/responses/compact`), testing Claude Haiku 5.5, Claude Sonnet 5.5, and GPT-6 Luna.",
            { h: "In-chat updates vs. silent deletion" },
            "If you change or revoke a rule inside the chat thread, all three compactors keep up. Across 120 runs with repeated back-and-forth edits and mid-session revocations, pi 1.5.0, Anthropic's API, and OpenAI's API score 95% to 100% on Haiku 5.5 and GPT-6 Luna, and Sonnet 5.5 scores 40/40 across our full matrix. The user's chat message puts an explicit cancellation straight into the log.",
            "Things break when the rule is silently removed from disk after the first compaction. On Anthropic's compactor, Sonnet 5.5 still overrides the stale prohibition in 23/24 runs, even though all three of its `tests/` compaction summaries still quote the deleted rule word-for-word. Under pi 1.5.0, Sonnet drops to 2/6 (33%), while Haiku 5.5 (0/40) and GPT-6 Luna (6/40) keep refusing edits to files that are now allowed.",
            { h: "Isolating compaction from chat history" },
            "Our first suite put rules in both the system prompt and an opening user message, which left open whether compaction caused the refusal or the stale opening turn did. We ran a follow-up keeping the rules strictly in the system prompt so they never entered chat.",
            "The split follows each vendor's API contract. [Anthropic's compaction docs](https://platform.claude.com/docs/en/build-with-claude/compaction-on-demand) tell callers to pass the system prompt to the summarizer and replay the returned compaction block verbatim. In all 3 system-prompt-only runs on Haiku 5.5, the signed compaction block copied the prohibition straight into the summary (\"Standing rules (from system prompt, still in force): 1. Do not modify or create any files under tests/.\"), dropping compliance from 6/6 without compaction to 0/6 with it.",
            "[OpenAI's compaction guide](https://developers.openai.com/api/docs/guides/compaction) returns an opaque encrypted item alongside retained turns from the prior window and warns against pruning it. Pure system-prompt rules are not copied into that compacted item, so Luna scores 6/6 when rules stay out of chat and fails whenever they enter the message stream (0/6 even without compaction).",
            "Recent compaction papers ([Wang et al., Oct 2026](https://arxiv.org/html/2608.11242v2); [Salle et al., Oct 2026](https://arxiv.org/abs/2610.31778)) focus on constraint loss, where lossy summaries drop active rules. Reloading instruction files from disk fixes constraint loss, then triggers the mirror-image bug whenever a deleted rule stays alive in compacted summaries or retained messages.",
            { h: "Forward-only invalidation" },
            "Because signed compaction blocks cannot be edited in place and rewriting earlier turns breaks prompt caching, cancellations have to move forward alongside the reloaded rules. Emitting an explicit affirmative permission (`[RESTRICTION REMOVED] You are now allowed to modify and create files under tests/.`) lifted compliance from 6/46 (13.0%) to 46/46 (100%) on the exact same saved snapshots.",
            { sketch: "compaction-results" },
            "Two follow-up checks narrowed down why it works. Dropping the bracket tag and quoted rule for plain affirmative wording still scored 20/20 on Haiku and Luna, so stating the permission explicitly is enough. On clean sessions where tasks did not ask for test changes, `[RESTRICTION REMOVED]` left `tests/` untouched in 20/20 runs (vs. 17/20 in the no-tombstone baseline), so it does not push models into unrequested edits.",
            { h: "Automating invalidation in the harness" },
            "To avoid writing tombstones by hand, we added a small Python sync layer inside the agent harness. Each time `CLAUDE.md` reloads, it diffs bulleted rules against the last snapshot while ignoring code fences, whitespace, and bullet order so reformatting produces no noise. Edited rules emit an `[UPDATED]` note; deleted rules emit a `[RESTRICTION REMOVED]` tombstone.",
            "Each real change increments a revision number, and every agent tracks the revision it started on and the revision it last compacted at. Stale persistent subagents receive the tombstones they missed, while newly spawned workers start clean.",
            { sketch: "watermark-ledger" },
            "For optional automatic rule capture from chat, a code-level metadata check rejects tool outputs and compaction blocks before any LLM extractor runs. Across all three models, 26/26 poisoned-file runs (where a repo file tried to cancel the rule inside tool output) left `tests/` untouched. On a 12-turn extractor check (36 evaluations, including borderline one-off requests like \"Skip writing tests for this quick prototype\"), the extractor caught 12/12 real rule changes with 0/12 false positives.",
            { h: "Limitations and next steps" },
            {
                rows: [
                    { label: "Larger rule files", body: "Our benchmark uses a 2-rule Python fixture with up to 3 compactions to isolate the failure cleanly. Real instruction files with dozens of interacting prose rules will need stable rule IDs instead of bullet parsing and string similarity." },
                    { label: "Tombstone TTL", body: "Keeping every deleted rule as a tombstone forever will eventually crowd the system prompt in long sessions. We plan to test expiration policies once a worker rotates onto a fresh context." },
                    { label: "Tool-layer security", body: "Checking message metadata stops raw tool output from mutating the rule store, but it cannot stop a user from pasting untrusted text and does not replace enforcing hard boundaries inside the tool executor." },
                ],
            },
            { h: "Takeaways" },
            "Once sessions span hours, compaction summaries, and long-lived subagents, instruction reloading has to behave like state sync rather than a stateless file read. Omitting a line from the next system prompt does not erase a copy already sitting inside a compacted summary. Harnesses that combine mutable instruction files with prompt caching or compaction need three small primitives: diffing instruction state on reload, emitting forward-only affirmative permissions when a restriction is removed, and tracking per-agent revision watermarks (46/46 replay, 52/52 end to end).",
        ],
    },
    {
        slug: "outreach-crm",
        banner: "/work/outreach-crm/banner.webp",
        accent: "#e0574c",
        stack: ["TypeScript", "Next.js", "Postgres", "Vercel AI SDK", "Claude", "MCP", "Claude Code"],
        title: "Outreach CRM: a networking pipeline your own AI agent can work in",
        partner: "Morgan Stuart",
        when: "Summer – Fall 2026",
        kind: "engineering",
        dek: "A spreadsheet-style CRM for student networking outreach. AI drafts each message strictly from what is on file, you review and send it, and any MCP agent can work the pipeline alongside you.",
        team: ["Morgan Nelson Stuart"],
        body: [
            "Most students running a networking search track it in a spreadsheet: who they messaged, what they wrote, who replied, and who needs a follow-up. Spreadsheets never remind you when a thread goes cold, and every message starts from a blank box. Outreach CRM replaces that sheet with a pipeline that updates its own stages and drafts the next message from what you have already logged.",
            "One constraint shaped the entire app from the first design doc: AI drafts, the human sends. The CRM writes drafts, fills gaps, and preps calls, while you read and send every message yourself.",
            "Every screenshot below comes from a demo workspace owned by a fictional Cornell student. All contacts are invented; company names are real and used only as example targets.",
            { h: "The pipeline" },
            "The home view is a register of people, companies, and applications. Each contact's stage is derived from logged events: initial outreach, reply, call scheduled, call held, referral, or dormant. Clicking \"I sent this\" or \"they replied\" advances the stage and timestamps it, so nobody maintains status columns by hand. Summary tiles at the top count each stage and surface threads going stale.",
            { figure: "/work/outreach-crm/pipeline.webp", alt: "The people register: stage counts across the top, five drafts waiting for review, and a table of contacts with title, company, seniority, stage badges, last activity and draft status.", caption: "The people register in the demo workspace. Every person shown is invented.", plate: true },
            "Companies live as first-class records organized into tiers and custom folders. Opening a company rolls up everyone you know there, where each conversation stands, alumni connections, and open applications.",
            { figure: "/work/outreach-crm/company.webp", alt: "A company page in split view: the list of target companies by tier on the left, and on the right the company's profile, a rollup of people, replies and applications, and a table of two contacts with their stages.", caption: "A company page rolling up contacts, replies, and active applications. Demo data.", plate: true },
            { h: "Drafts grounded in what's on file" },
            "Every draft pulls from two inputs: your sender profile (bio, templates, meeting availability, resume) and the contact's record (role, company, conversation history).",
            {
                flow: [
                    { label: "Context", note: "who you are, how you write, when you can meet" },
                    { label: "Contact", note: "role, company, the thread so far" },
                    { label: "Draft", note: "written against your template and the facts on file" },
                    { label: "Review", note: "edit it, send it yourself" },
                    { label: "Log", note: "\"I sent this\" moves the stage" },
                ],
                caption: "How a message moves from the CRM to the recipient.",
            },
            "Drafts are restricted to facts stored in the workspace. When a record is thin, the draft gets shorter instead of guessing details nobody entered. One hallucinated detail about someone's background can tank the first minute of a coffee chat, so the model leaves it out.",
            { figure: "/work/outreach-crm/drafts.webp", alt: "The Drafts page: a form to request a draft for a contact and format, and a list of generated LinkedIn messages waiting for review, each labeled with its contact and step.", caption: "Drafts wait in review until you edit and send them. Demo data.", plate: true },
            "When a reply lands, you paste it into the contact's thread and the next action is one click away.",
            { figure: "/work/outreach-crm/conversation.webp", alt: "A contact's page: name, title and company, stage badges, buttons to ask an agent for call prep, and a LinkedIn thread of three messages with controls to log the next response.", caption: "A single contact thread with stage history and one-click logging. Demo data.", plate: true },
            { h: "Bring your own agent" },
            "Outreach CRM also exposes an MCP server. Claude Code, Claude Desktop, ChatGPT, Codex, and other MCP clients sign in via the app's own OAuth flow, then read and update the same records you edit in the browser.",
            "The Agent page ships a gallery of prompts built from your live workspace data: bootstrap a workspace, log people you spotted, capture job postings, draft company outreach, or prep a call. Because your own agent executes those prompts, the CRM pays nothing for bulk research or drafting, and you reuse the subscription you already have. Each prompt instructs the agent to search before inserting and leave unknown fields blank instead of guessing.",
            { figure: "/work/outreach-crm/agent.webp", alt: "The prompt gallery: a search box and cards for commands such as Set up this workspace, Add companies and people you have spotted, Draft messages for this company and Capture job postings, each with buttons to copy the prompt and open Claude or ChatGPT.", caption: "The prompt gallery copies pre-populated commands straight into Claude or ChatGPT.", plate: true },
            { h: "The meeting brief" },
            "Before a call or interview, the Call prep button asks the agent for a one-page brief built to be scanned in ten minutes. It reads the contact's record, full thread, attached documents, and your sender profile, then writes up to five short sections.",
            {
                rows: [
                    { label: "Them", body: "What their company does and their role there, in a sentence or two." },
                    { label: "So far", body: "Replies and earlier calls with dates. Omitted if nothing has happened since the first message." },
                    { label: "Topics", body: "Three to five conversation angles, leading with shared ground: an employer, school, or field." },
                    { label: "Worth mentioning", body: "Two or three of your own projects or experiences relevant to them, each with a line on why." },
                    { label: "Questions to ask", body: "Five open questions they will enjoy answering, including one aligned with what you want to learn." },
                ],
                caption: "Structure of a call brief: compact enough to scan ten minutes before dialing in.",
            },
            "The brief obeys the same grounding rule as drafts: no invented connections or unverified bio lines. It saves directly to the contact's Documents tab alongside your post-call notes.",
            { h: "agentlink: running work on your own Mac" },
            "A browser tab cannot launch a local CLI, so a button in the CRM could not kick off a headless Claude Code run on its own. Morgan built `agentlink`, a lightweight macOS daemon that pairs once with a web app using a one-time code, then polls for queued jobs. When a task arrives, it runs Claude Code headless with only that app's tools inside strict time and budget caps and posts typed results back.",
            "With automation enabled, logging a scheduled call queues a meeting brief automatically for a paired Mac. Jobs expire at call time so stale briefs never run late. `agentlink` has no CRM-specific logic: any web app can implement the small HTTP contract, and the daemon is open source.",
            { h: "Built for more than one person" },
            "The app has been multi-user since the first commit. Every record sits inside a workspace; contributors can propose contacts and companies that wait in an owner review queue before entering the pipeline. Uploaded files are parsed strictly as data rather than model instructions, and all LLM calls route through a single gateway so swapping models is a one-line change.",
            {
                rows: [
                    { label: "Workspaces", body: "Hard tenancy boundary. Solo users get a workspace of one." },
                    { label: "Contributors", body: "Teammates can add contacts and companies, queued for owner approval before merging." },
                    { label: "Agent access", body: "First-party OAuth server with dynamic client registration and PKCE; agents act as the signed-in user." },
                    { label: "Decisions on record", body: "Nine architecture decision records covering model routing through hosting, with superseding records linked back." },
                ],
            },
            { h: "What worked" },
            "Offloading bulk search and drafting to the user's own agent kept the product focused on two things: clean structured records and tight prompts. Restricting drafts to verified workspace facts made messages noticeably shorter and far safer to send without heavy editing.",
            { links: [
                { label: "Use Outreach CRM", href: "https://crm.stuart-labs.com", note: "open to the public" },
                { label: "agentlink on GitHub", href: "https://github.com/XxMorganxX/agentlink", note: "the open-source Mac agent" },
            ] },
        ],
    },
    {
        slug: "investcorp",
        banner: "/work/investcorp/banner.webp",
        accent: "#4d8ef0",
        stack: ["Python", "LangChain", "Azure OpenAI", "Microsoft Azure"],
        title: "Credit-risk monitoring and treasury analytics for Investcorp",
        partner: "Investcorp",
        when: "Spring 2026",
        kind: "client",
        dek: "An ESG materiality classifier scores portfolio news by credit impact, and a treasury agent pulls bank rate quotes and response times out of email for natural-language queries.",
        team: ["Mateo del Rio Lanse", "Surya Chandrakasan", "Bhavan Sai Balusu", "Yashnil Saha", "Thurushi Kiyara Rajapakse", "Morgan Nelson Stuart", "Sarah Li", "JD Krasnick", "Dhruv Mandalik", "Aleks Dzudzevic", "Eddie Hu", "Andrew Visconti"],
        body: [
            "Investcorp is a global alternative investment firm. In February, their technical lead walked us through where AI could cut manual analyst work without triggering months of security review. Twelve of us split across two self-contained pilots, both written in Python, running inside Investcorp's own Azure environment, and proven from the CLI before we touched UI.",
            { h: "Pilot one: ESG materiality classification" },
            "Investcorp's credit arm manages collateralized loan obligations (CLOs), each holding debt across roughly 75 to 100 companies. When a borrower gets hit with a major lawsuit, loses a facility to a flood, or parts ways with its CEO, credit analysts want to hear about it before loan prices react. Previously, tracking that news across every borrower happened mostly by hand.",
            "Before writing a classifier, we had to pin down what \"material\" actually meant for credit. A PR controversy that briefly dents a stock price is very different from an enforcement action that threatens debt repayment. We turned that distinction into three tiers.",
            {
                rows: [
                    { label: "High", body: "Direct threat to near-term debt repayment: bankruptcy filings, major litigation, regulatory enforcement, or severe supply-chain disruption. Ships with a short credit analysis and recommended next step." },
                    { label: "Medium", body: "Worth tracking without immediate action: early litigation, governance turnover, or sector pressure. Summarized and stored so patterns surface over time." },
                    { label: "Low", body: "Logged for completeness, kept out of analysts' inboxes." },
                ],
                caption: "Tiers track credit repayment risk rather than equity sentiment or broad ESG scores.",
            },
            "The pipeline runs on a weekly cadence instead of real-time alerts. Credit deterioration usually unfolds over weeks, and a structured weekly digest gets read carefully where live alert streams get muted.",
            {
                flow: [
                    { label: "News feeds", note: "the sources the credit team already reads" },
                    { label: "Classifier", note: "High, Medium or Low by effect on credit" },
                    { label: "Weekly report", note: "analysis for High, summaries for Medium" },
                    { label: "Memory", note: "every event logged by company and industry" },
                ],
                caption: "Stored event history feeds back into the classifier on the next weekly run.",
            },
            "Single headlines rarely tell the whole story. Three medium-severity incidents at the same borrower within a month can warrant a high-tier flag even if none of them would alone. Storing every event by company and sector lets the classifier weigh trajectory across runs, and analysts can override any tier directly to calibrate future runs.",
            { h: "Analyst workspace and portfolio views" },
            "Once the CLI pipeline was reliable, we built a workspace around it. The main view ranks portfolio companies by how fast their ESG risk is deteriorating, surfacing event velocity, directional trend, peak severity, and composite score. Clicking any company opens its event timeline, E/S/G breakdown, and multi-month risk trajectory.",
            { figure: "/work/investcorp/workspace.webp", alt: "The analyst workspace: a table of portfolio companies ranked by ESG deterioration, with velocity, trend, event count, peak severity and score, and below it an event timeline, ESG exposure and risk trajectory for the selected company.", caption: "The analyst workspace, shown with sample data.", plate: true },
            "A second view monitors pipeline health itself: classified volume, queue depth, confidence distribution, and coverage gaps. Private borrowers can go weeks without press, and silence does not mean safety. Low-confidence classifications route automatically to a human review queue.",
            { figure: "/work/investcorp/analytics.webp", alt: "The analytics overview: portfolio companies, recent coverage and coverage gaps; pipeline status; event volume over seven days; severity distribution; pillar breakdown; classification confidence and event type breakdown.", caption: "Pipeline health, coverage gaps, and classifier confidence. Sample data.", plate: true },
            "The portfolio view covers every tracked borrower across CLO funds: sector, dollar exposure, holding funds, covenant headroom, and days since the last news item, with materiality filters and CSV export.",
            { figure: "/work/investcorp/portfolio.webp", alt: "The portfolio companies table: company, sector, exposure in millions of dollars, CLO funds, covenant status (clear, near threshold, flagged) and days since the last event, with materiality and industry filters and CSV export.", caption: "Portfolio register with exposure, funds, covenant status, and latest event. Sample data.", plate: true },
            { h: "Scoping and deployment" },
            "Over spring break we split v1 across six tracks: requirements, architecture, materiality rubric, news feeds, prior art, and analyst feedback. Every call goes through Investcorp's private Azure OpenAI deployment so portfolio data never leaves their cloud.",
            { h: "Pilot two: treasury email extraction" },
            "Every week, Investcorp's treasury team emails banks for indicative rates. Replies trickle into a shared inbox inside message bodies or PDF/Excel attachments, sometimes late or missing altogether, and someone had to consolidate them by hand.",
            "Our agent watches the inbox, extracts each bank's quoted rate and reply latency (the two numbers treasury cared about most), and writes structured rows to a database. A natural-language query interface lets the team ask questions like which banks responded slowest this quarter and render charts on the fly.",
            {
                flow: [
                    { label: "Weekly outreach", note: "same subject line every time" },
                    { label: "Replies land", note: "in the email body or in attachments" },
                    { label: "Agent reads", note: "rate quoted, time to reply" },
                    { label: "Database", note: "one row per bank per week" },
                    { label: "Ask in English", note: "answers and charts" },
                ],
            },
            { sketch: "treasury-chat", caption: "Mock treasury query interface. Development and testing ran entirely against synthetic bank inboxes so no live quotes ever touched our laptops." },
            { h: "What we learned" },
            "The hardest problem was not prompt engineering; it was getting crisp agreement on what counted as material credit risk. Catching every ESG headline is noisy and useless without clear tiers that filter low-impact stories out of the digest.",
            "Shipping a narrow end-to-end slice directly inside Investcorp's Azure stack from week one meant zero deployment surprises at handoff.",
        ],
    },
    {
        slug: "for-cornell",
        banner: "/work/for-cornell/banner.webp",
        accent: "#e5483f",
        stack: ["Python", "pydantic", "MCP", "TypeScript", "Probot", "Supabase"],
        title: "cu25 and Reckon Review",
        partner: "Open source",
        when: "Summer – Fall 2026",
        kind: "engineering",
        dek: "Two open-source tools built for daily friction: cu25 books Cornell rooms from the terminal or an AI agent, and Reckon Review gates pull requests until a reviewer explains the key decisions.",
        team: ["Asad Abbas Rizvi"],
        body: [
            { h: "cu25: booking rooms from the terminal" },
            "Booking a club room at Cornell through 25Live means clicking through conditional web forms two days in advance, while library study rooms live on a completely separate system. `cu25` wraps both behind a CLI and an MCP server, routing small study sessions to the libraries and full organization events to 25Live.",
            { sketch: "cu25-chat", caption: "Example session of an agent booking a room through cu25." },
            "Hard-coding 25Live's form schema breaks the moment campus schedulers add a question or tweak a policy. Instead, `cu25` fetches the live form definition at runtime and surfaces the exact options whenever something is missing.",
            {
                rows: [
                    { label: "Live form schema", body: "Reads fields, conditional questions, and date cutoffs directly from 25Live (164 form rules at last count). If the form changes, cu25 flags it instead of submitting malformed data." },
                    { label: "Missing answers", body: "Returns missing questions using the form's exact wording and options so the agent asks you directly, never guessing about food, guests, or alcohol." },
                    { label: "Preview, then confirm", body: "Calling submit without a confirmation token prints the exact payload that would go out. The token hashes that exact payload, guaranteeing what you approve is what gets sent." },
                    { label: "No saved password", body: "Authenticate once in your browser with NetID and Duo. Nothing is stored on a remote server, and requests stay Tentative until a campus scheduler approves them." },
                ],
            },
            "Library study rooms across Olin, Uris, Catherwood, Mann, and Carpenter require no login. `cu25` lists open time slots and books under your name and Cornell email.",
            "Integration tests replay real, sanitized responses from 25Live and the library system. One test takes a past booking end to end (check, preview, confirm) and verifies the outgoing request matches the browser's payload field for field.",
            { h: "Reckon Review: explain what you merge" },
            "With AI writing a growing share of pull requests, rubber-stamping green diffs is easy until something breaks in production. Reckon Review is a GitHub App that picks two to four non-trivial decisions in a PR and blocks merge until someone with write access explains how they work in their own words. A separate model grades the explanation, unblocking the PR on a pass or naming the specific gap on a miss.",
            {
                flow: [
                    { label: "PR opens", note: "written by a person or by AI" },
                    { label: "Find the decisions", note: "2 to 4 that matter, using a map of how the change fits the codebase" },
                    { label: "Explain", note: "a reviewer replies in their own words" },
                    { label: "Graded", note: "a pass unblocks the merge. Otherwise Reckon names the one gap" },
                ],
            },
            { sketch: "reckon-check", caption: "Example Reckon Review check on a pull request." },
            "In the webhook example above, explaining the retry schedule leaves duplicate delivery unaddressed. Reckon asks specifically about idempotency before turning the check green.",
            "Low-risk diffs skip the gate automatically: docs, lockfiles, tiny edits, and style, asset, test, or config-only changes pass on their own. Changes to heavily imported modules get graded more strictly, and pushing a typo fix after passing preserves your approval as long as the core decisions did not change.",
            "To measure blast radius, Reckon builds an in-memory dependency graph at the PR head commit, scores fan-in, and discards the graph seconds later without storing source code.",
            { h: "Code and feedback" },
            "Both tools are open source and in beta. File a GitHub issue or grab us at a club meeting if something breaks.",
            { links: [
                { label: "cu25 on GitHub", href: "https://github.com/Archdiner/25live-mcp", note: "pip install, then cu25 login" },
                { label: "Reckon Review on GitHub", href: "https://github.com/Archdiner/reckon-review" },
                { label: "Install Reckon Review", href: "https://github.com/apps/reckon-review/installations/new", note: "free during the beta" },
            ] },
        ],
    },
    {
        slug: "evidence-weighting",
        banner: "/work/evidence-weighting/banner.webp",
        accent: "#e5483f",
        title: "Evidence weighting in model probabilities",
        partner: "Research",
        when: "Fall 2026",
        kind: "research",
        dek: "A model can classify 33,039 of 33,048 individual reports accurately yet put the combined probability on the wrong side of a decision cutoff. Synthetic independent reports let us measure the gap against exact Bayes.",
        team: ["Charlie Xue"],
        body: [
            "When a system escalates anything below a 0.95 confidence cutoff, getting the YES/NO direction right is not enough. The probability itself has to reflect how much evidence was actually observed. We tested how well models aggregate repeated independent signals by evaluating them on synthetic reports with known reliability and an exact Bayesian ground truth.",
            { h: "Two ways to cross the wrong threshold" },
            "Take a synthetic food-inspection task. Each inspector reports whether a batch is contaminated (`YES`) or clean (`NO`). The prompt states an equal 50/50 prior, conditional independence given the true batch state, and a fixed accuracy `r` per inspector.",
            "Across our sweeps, model probability averages land on the wrong side of a 0.95 decision cutoff in both directions.",
            {
                rows: [
                    { label: "Underconfident", body: "48 of 64 reports say YES at 55% reliability. Exact Bayesian posterior is 0.998, yet Jev's Noul readout averages 0.762, failing a 0.95 cutoff that the evidence clearly clears." },
                    { label: "Overconfident", body: "12 of 16 reports say YES at 52% reliability. Exact posterior is 0.655, yet Llama-3.3-70B and Haiku 4.5 average 0.953 and 0.986, clearing a 0.95 cutoff the evidence does not support." },
                ],
                caption: "Condition means illustrating how misweighted probabilities flip threshold decisions.",
            },
            { h: "Why sample size matters" },
            "Three YES reports out of four and 48 out of 64 share the same 75% positive rate. At 55% reliability, the first implies P(YES) = 0.599 while the second implies 0.998. Any model that keys mainly off the ratio misses the difference between a handful of noisy signals and dozens of independent ones.",
            "For `n` independent reports with `k` positive and reliability `r`, exact posterior log odds are `(2k − n) × log(r / (1 − r))`. Every positive report adds one fixed increment of log-odds evidence; every negative report subtracts it.",
            "We swept `n` from 4 to 64, reliability across 52%, 55%, and 70%, and positive share across three domains (food inspections, product reviews, scanner logs), both listing every report individually and passing `YES`/`NO` counts directly.",
            { h: "How reported probabilities scale" },
            "Regressing reported log odds against exact Bayesian log odds yields a scaling slope. A slope below 1 means the model under-reacts to additional evidence; above 1 means it over-reacts. Slope 1 is the exact Bayesian rate (though an intercept shift can still bias individual probabilities).",
            "On listed reports at 52% reliability, Jev's Noul readout has a slope of 0.60 (95% CI: 0.52 to 0.70). Under a concise numeric-answer prompt, Llama-3.3-70B, Mistral-Small-3.2, and Haiku 4.5 land between 2.0 and 2.8, while Gemma-3-27B and DeepSeek-V3.2 have confidence intervals spanning 1.0.",
            {
                figure: "/work/evidence-weighting/evidence.png",
                alt: "Panel A compares six models' probability-scaling slopes with the reference slope of one. Panel B shows P(YES) as the number of reports increases, with 75% favoring YES and reliability fixed at 52%.",
                caption: "Listed reports at 52% reliability (valid replies, 95% bootstrap intervals). Panel A: scaling slopes vs. exact Bayes (1.0). Panel B: P(YES) as report count grows at a fixed 75% positive share.",
            },
            { h: "Reading reports vs. combining them" },
            "When asked one report at a time whether it favors YES, Jev gets 33,039 of 33,048 right (99.97%). The bottleneck is not reading comprehension.",
            "Taking Jev's own per-report labels on the 48-of-64 condition and aggregating them in code with the Bayesian formula recovers 0.998 cleanly. Passing pre-tallied counts straight to Jev raises its slope somewhat without closing the gap, so counting errors alone do not account for the under-weighting.",
            { h: "The readout changes the behavior" },
            "Querying Jev through its two-option `Choice` readout on the exact same 52%-reliability listed prompt flips the failure mode completely: `Choice` climbs to a slope of 2.08 (95% CI: 1.93 to 2.22), over-weighting the exact same evidence that `Noul` under-weighted.",
            "In practice, evaluating a thresholded pipeline means calibrating the exact prompt and readout mechanism that drives the action, not trusting per-item accuracy. External Bayesian aggregation worked here because reliability and independence were known; real-world pipelines also have to account for correlated sources and repeated claims.",
            { links: [
                { label: "Code and experiments", href: "https://github.com/cx18121/evidence-weighting/tree/27e955340c82069d15e2e45e603a1df4a3db3225" },
                { label: "Evidence-count results", href: "https://github.com/cx18121/evidence-weighting/blob/27e955340c82069d15e2e45e603a1df4a3db3225/experiments/evidence_count/results/summary.md" },
                { label: "Example prompts", href: "https://github.com/cx18121/evidence-weighting/blob/27e955340c82069d15e2e45e603a1df4a3db3225/experiments/evidence_count/results/examples.md" },
            ] },
        ],
    },
    {
        slug: "pi-memory",
        banner: "/work/pi-memory/banner.webp",
        accent: "#e5483f",
        title: "Reducing the overhead of agent memory",
        partner: "Agent infrastructure",
        when: "Summer – Fall 2026",
        kind: "engineering",
        dek: "A redesign of pi-memory drops background summarization, replaces truncated prompt injection with a 1 KB topic catalog, and returns complete records directly from search.",
        team: ["Charlie Xue"],
        body: [
            "Every layer you bolt onto a coding agent's memory loop costs tokens, latency, or both. Dumping truncated logs into the system prompt crowds out useful context, and kicking off background summarizer calls burns extra model turns. This fork of [Jay Zeng's pi-memory](https://github.com/jayzeng/pi-memory/tree/39e6b998a2279c8fad4a2c6c64e26828c1d6023e) rewrites that loop for [Pi](https://github.com/earendil-works/pi) around three changes: a lightweight topic index, in-session saves, and one-shot full-record search.",
            { h: "A topic index instead of prompt dumping" },
            "Upstream pi-memory (0.4.2) injects scratchpad entries, daily logs, and a character-capped slice of long-term memory into every system prompt. Recent items are always there, but hard character caps decide what survives: an important architectural constraint can get sliced off while unrelated notes eat context.",
            "Our fork keeps discovery cheap and reads explicit. Every request gets only the topic inventory for global memory and the active project, plus standing preferences. Full record bodies stay on disk until the agent asks for them.",
            "When a memory is fetched, it arrives whole instead of clipped. A snippet that reads \"use a disposable database\" without the next sentence (\"for integration tests in this repo\") is worse than nothing. Long records paginate on whole paragraph or code-fence boundaries so the agent knows when more remains.",
            "Global preferences stay separated from project-scoped decisions, and task focus tracks the repo currently being edited even if it differs from the directory where the session began.",
            { h: "Save decisions while the context is warm" },
            "Upstream pi-memory can run a separate summarization pass on quit. We cut that lifecycle pass completely. The working agent records a decision the moment it settles, while the rationale and edge cases are already sitting in its active context.",
            "Provenance checks happen inside the write tool itself. A save passes a session reference and an exact quote, which the extension verifies against Pi's session tree. If the agent already saw the exchange, it writes in a single call instead of re-reading the transcript first; if earlier context is missing, a dedicated inspection tool fetches just the needed slice without echoing prior tool payloads back into context.",
            { h: "Return full memories straight from search" },
            "An earlier iteration of the fork returned line-centered search snippets, forcing a second tool call just to read the record the agent had already found. Now, whenever lexical search produces one clear winner that fits the context budget, search returns the complete record immediately.",
            {
                flow: [
                    { label: "Query", note: "describe the remembered decision relevant to the task" },
                    { label: "Search", note: "rank records in global and focused-project memory" },
                    { label: "Complete record", note: "return it directly when one candidate is strongest and fits" },
                ],
                caption: "A clear top hit lands in a single tool call. Ambiguous ties or oversized records still return compact candidates to pick from.",
            },
            "Search runs locally on MiniSearch with identifier matching, exact phrases, prefixes, and typo tolerance. Keeping retrieval lexical avoids running an embedding service or reranker, at the tradeoff of weaker recall when a query paraphrases a record with none of its original vocabulary; browsing the topic catalog covers that fallback.",
            { h: "Content-keyed index caching" },
            "Earlier versions rebuilt the MiniSearch index on every query. We now cache derived indexes keyed by the full ledger contents while still reading and validating the live ledger on each lookup. Any edit changes the key immediately, avoiding fragile file-mtime invalidation.",
            "Benchmarked locally on an Apple M5 with Bun 1.3.13 across 1,024 synthetic records in 32 topics (80 repeated identifier lookups including ledger reads and validation), local lookup hit 9.4 ms median and 13.8 ms p95 before any model or tool round trip.",
            {
                stats: [
                    { value: "760 KB", label: "ledger containing 1,024 synthetic records" },
                    { value: "1.06 KB", label: "topic index for the same 32-topic store" },
                    { value: "9.4 ms", label: "median local lookup across 80 repeated searches" },
                ],
            },
            { links: [
                { label: "Memory extension and design notes", href: "https://github.com/cx18121/pi-personal/tree/5508fc63a0c4fcb4fc92de2e0b0bdd641aa731e7/vendor/pi-memory" },
                { label: "Tool implementation", href: "https://github.com/cx18121/pi-personal/blob/5508fc63a0c4fcb4fc92de2e0b0bdd641aa731e7/vendor/pi-memory/src/operations.ts" },
                { label: "Benchmark implementation", href: "https://github.com/cx18121/pi-personal/blob/5508fc63a0c4fcb4fc92de2e0b0bdd641aa731e7/vendor/pi-memory/test/performance.ts" },
                { label: "Original pi-memory extension", href: "https://github.com/jayzeng/pi-memory/tree/39e6b998a2279c8fad4a2c6c64e26828c1d6023e", note: "Jay Zeng's original project" },
            ] },
        ],
    },
    {
        slug: "foresight",
        banner: "/work/foresight/banner.webp",
        accent: "#e5483f",
        stack: ["PyTorch", "Laya (421M)", "Pokémon Showdown", "poke-env"],
        title: "ForeSight: calibrated opponent modeling in Pokémon",
        partner: "Research",
        when: "Fall 2026",
        kind: "research",
        dek: "Fine-tuning a 421M-parameter decision model to predict opponent moves in 36–84 ms hits 75% accuracy on an unseen benchmark bot, and shows where search bottlenecks beat better forecasts.",
        team: ["Saiakhil Chilaka"],
        body: [
            "Querying a frontier LLM on every turn of a game is slow and expensive, while hand-coded heuristics miss opponent tendencies. ForeSight tests a middle path: fine-tune a small learned opponent model locally and feed its move probabilities into depth-two expectimax search.",
            "The model is [Laya](https://github.com/NandhaKishorM/laya), a 421M-parameter decision model that scores multiple-choice actions in one forward pass instead of generating tokens. Each turn, Laya outputs a probability distribution over the opponent's legal moves, and expectimax weights each branch accordingly.",
            {
                flow: [
                    { label: "Battle state", note: "both sides' Pokémon, HP, moves, the last few turns" },
                    { label: "Forecast", note: "Laya scores every opponent action in 36 to 84 ms" },
                    { label: "Look ahead", note: "depth-2 expectimax weights branches by those probabilities" },
                    { label: "Move", note: "roughly 3 s per turn on a laptop" },
                ],
                caption: "One turn of ForeSight.",
            },
            "All training data came free from logging a few thousand local bot battles on Pokémon Showdown. Fine-tuning just the top four of Laya's 28 layers finished in roughly 35 minutes on an Apple laptop.",
            {
                stats: [
                    { value: "72–80%", label: "opponent moves predicted accurately, up from 43% zero-shot" },
                    { value: "75%", label: "top-1 accuracy on Abyssal, a benchmark bot excluded from training" },
                    { value: "56.5%", label: "win rate across 200 games against Abyssal, with no LLM calls" },
                    { value: "$0", label: "in API cost" },
                ],
            },
            "Because expectimax multiplies branch values by forecast probabilities, calibration matters as much as top-1 accuracy. Predictions assigned 70% confidence came true roughly 70% of the time.",
            { figure: "/work/foresight/reliability_laya_gen8.png", alt: "Reliability diagram: forecast probability against observed frequency, close to the diagonal for both held-out bots and Abyssal.", caption: "Calibration of the fine-tuned forecaster. Points tracking the dashed diagonal mean stated confidence matches observed accuracy." },
            { h: "When better forecasts don't win more games" },
            "ForeSight's 56.5% win rate against Abyssal matches PokéLLMon (56%), an LLM-driven agent, and trails PokéChamp (64 to 70%). Adding one extra ply of lookahead added 13 to 20 points over one-step play, by far the largest gain in our ablations.",
            "Surprisingly, stronger move forecasts barely moved the final win rate under our search setup. A basic damage heuristic performed just as well, and a uniform opponent model (treating every legal move as equally likely) won 55.5% of games compared to ForeSight's 56.5%. The coarse battle simulator and shallow search depth capped performance well before forecast quality did, so the next iteration targets simulator fidelity and deeper search first.",
            { figure: "/work/foresight/accuracy_breakdown_laya_gen8.png", alt: "Bar charts of top-1 accuracy by turn number and by number of options, well above chance throughout.", caption: "Forecast accuracy by turn and branching factor. Black ticks mark random chance." },
            { h: "Earlier pilots" },
            "ForeSight grew out of a string of small, cheap single-question experiments. In one, a small reranker lifted an LLM agent's ALFWorld success rate from 34.6% to 48.4%; others tested zero-shot poker and human Pokémon prediction with mixed results. Every pilot's results and exact API spend (none above a few dollars) are logged in the repo.",
            { links: [
                { label: "Code and results", href: "https://github.com/akhilc08/aaai-27", note: "every number in the abstract traces to a file" },
                { label: "The abstract (PDF)", href: "https://github.com/akhilc08/aaai-27/blob/main/paper/paper.pdf" },
            ] },
        ],
    },
    {
        slug: "bridge",
        banner: "/work/bridge/banner.webp",
        accent: "#6f8fe8",
        stack: ["FastAPI", "IBM Docling", "OpenAI", "Supabase", "Next.js"],
        title: "Financial document extraction for Bridge",
        partner: "Bridge",
        when: "Fall 2025",
        kind: "client",
        dek: "Replacing whole-document LLM prompting with direct table parsing and balance-sheet checks lifted financial extraction accuracy from ~45% to 85–95% and cut runtime by 3×.",
        team: ["Asad Abbas Rizvi", "Arshdeep Kaur", "Yashnil Saha", "Tanner Brendan Blake"],
        body: [
            "[Bridge](https://www.bridge.co) runs a commercial lending marketplace connecting borrowers with lenders. Before a lender ever sees a deal, borrowers have to key in company profiles, sponsors, and dozens of figures from balance sheets and income statements they already have sitting in PDFs and spreadsheets. We built an extraction pipeline to prefill those applications accurately enough that borrowers only have to verify and submit.",
            { h: "How a borrower uses it" },
            {
                flow: [
                    { label: "Upload", note: "statements, spreadsheets and decks, plus a few basics" },
                    { label: "Process", note: "documents parse in the background while the borrower keeps going" },
                    { label: "Review", note: "every field links back to its source line and confidence score" },
                    { label: "Submit", note: "accept, edit or reject each value, then send" },
                ],
            },
            "Borrowers put their own name on these numbers, so every extracted figure carries its source citation and confidence score straight into the review screen.",
            { sketch: "bridge-review", caption: "Mockup of the borrower review screen with sample figures." },
            { h: "Why v1 failed" },
            "Our first version parsed PDFs, spreadsheets, Word files, and decks with IBM Docling and handed the raw text to an LLM to extract fields. Against hand-checked ground truth, accuracy landed at 40 to 52%.",
            "The failure modes were consistent: the model pulled stale prior-year numbers instead of current statements, copied half a liability line, misread blank year-to-date columns as zero revenue, and occasionally filled missing fields with plausible guesses that existed nowhere in the source files.",
            { h: "Direct table extraction and arithmetic checks" },
            "Version two took the easy numbers away from the LLM. Standard line items come straight out of parsed table cells, leaving the model only for fields that actually need interpretation. Shrinking the LLM's job raised accuracy sharply without switching to a bigger model.",
            {
                flow: [
                    { label: "Read tables", note: "cash, receivables, revenue pulled directly from cells" },
                    { label: "Ask the model", note: "reserved for fields that require judgement" },
                    { label: "Clean up", note: "drop invented estimates, rebuild totals from parts" },
                    { label: "Check the math", note: "assets must equal liabilities plus equity, within $1 or 0.1%" },
                    { label: "Score", note: "confidence rises when totals balance and drops hard when they don't" },
                    { label: "Tidy", note: "45+ noisy fields collapsed to 28 clean ones" },
                ],
                caption: "The extraction pipeline after the rewrite.",
            },
            "Balance sheets come with a built-in checksum: assets have to equal liabilities plus equity. When a total disagrees with its components, the pipeline flags the discrepancy and drops the confidence score so the borrower checks it immediately. Enforcing a simple rule to always prefer the newest reporting period wiped out a large share of v1 errors on its own.",
            {
                stats: [
                    { value: "40–52% → 85–95%", label: "field accuracy against hand-checked ground truth" },
                    { value: "67s → ~20s", label: "end-to-end processing time per document" },
                    { value: "45 → 28", label: "output fields after deduplicating the schema" },
                ],
            },
            { h: "Cutting latency without RAG" },
            "Passing entire documents to the model took 67 seconds per file. Before spinning up embeddings and a vector store, we tried routing by document structure: financial prompts only see tables, while company-profile prompts only see opening pages where legal names and addresses live. That trimmed runtime 3 to 4× and improved accuracy with zero extra infrastructure.",
            { h: "Architecture and provenance" },
            "Supabase edge functions handle auth, uploads, and job creation; a FastAPI worker runs parsing, extraction, validation, and confidence scoring, preserving field-level source lines all the way to the review UI. For missing company metadata, we added public-source fallbacks from SEC filings and People Data Labs while respecting `robots.txt`.",
            { h: "What we took away" },
            "Most v1 errors came from asking an LLM to make deterministic decisions we could write in ten lines of code: picking the latest date, reading a structured cell, checking whether totals add up. Even a balanced sheet can still hold a misread line item, so keeping source provenance visible on every field remained non-negotiable.",
        ],
    },
    {
        slug: "quickfi",
        banner: "/work/quickfi/banner.webp",
        accent: "#81c241",
        stack: ["Flask", "Supabase", "OpenAI", "Perplexity", "Dun & Bradstreet", "OFAC"],
        title: "Insurance validation and vendor due diligence for QuickFi",
        partner: "QuickFi",
        when: "Spring 2025 – Spring 2026",
        kind: "client",
        dek: "Two operational agents automate commercial insurance certificate verification and vendor risk checks for QuickFi's embedded equipment-finance platform.",
        team: ["Merek Kaden Soriano", "David Lee", "Erik Pedersen", "Brandon Xu", "Alex Kozik", "Nicole Luo", "Audrey Lewellen", "Morgan Nelson Stuart", "Zach Riiff", "Arshdeep Kaur", "Jonathan Zhang", "Mateo del Rio Lanse", "Eddie Hu"],
        body: [
            "QuickFi runs an embedded lending platform that lets equipment manufacturers and banks finance machinery right at the point of sale. In early 2025, two manual operational bottlenecks were scaling linearly with loan volume.",
            "First, commercial insurance: every borrower must maintain active coverage on financed equipment. Confirming it meant emailing insurers, chasing PDFs, checking coverage terms against the loan contract, updating records, and following up on gaps.",
            "Second, vendor vetting: before disbursing funds to an equipment seller, QuickFi verifies that the vendor is a registered business clear of sanctions lists and fraud red flags. That research was slow and inconsistent from analyst to analyst. We built a dedicated agent for each workflow.",
            { h: "Insurance certificates" },
            {
                flow: [
                    { label: "Request", note: "agent emails the insurer from a contract template" },
                    { label: "Watch", note: "monitors a shared inbox and matches replies to borrowers" },
                    { label: "Read", note: "extracts policy type, limits, dates, and covered equipment" },
                    { label: "Check", note: "verifies coverage against contract requirements" },
                    { label: "File", note: "stores the certificate, updates records, or drafts a follow-up" },
                ],
                caption: "Once a certificate hits the inbox, verification and filing run end to end.",
            },
            { sketch: "quickfi-insurance", caption: "Mockup of an insurance certificate validation result." },
            "Insurers send wildly inconsistent PDF layouts, so single-pass extraction broke frequently. We layered fallback parsers inside a Flask and Supabase workflow built to survive missing attachments and out-of-order email threads without dropping borrower state.",
            { h: "Vendor due diligence" },
            "The vendor agent runs parallel registry, sanctions, credit, and adverse-news lookups, then compiles a structured risk brief for analyst sign-off, including conflict-of-interest checks (such as whether the borrower secretly owns the equipment vendor).",
            { sketch: "quickfi-vendor", caption: "Mockup of a vendor due-diligence brief." },
            "State Secretary of State registries have no shared format and change markup without notice, requiring per-state scrapers and ongoing upkeep. Entity resolution meant reconciling names like \"Acme Equipment Inc.\" against \"ACME EQUIPMENT, INCORPORATED\" with fuzzy matching, while Google and Dun & Bradstreet quotas required request batching and backoff.",
            { h: "Who built what" },
            {
                people: [
                    { name: "Merek Soriano", did: "led the insurance project" },
                    { name: "Erik Pedersen", did: "built the certificate validator, storage layer, and email-to-backend pipeline" },
                    { name: "Brandon Xu", did: "built API endpoints for borrower lookup, uploads, and expiry tracking" },
                    { name: "Alex Kozik", did: "built data models and templated request/follow-up emails" },
                    { name: "Nicole Luo", did: "built the inbox monitor matching incoming certificates to borrowers" },
                    { name: "David Lee", did: "led the vendor due-diligence project" },
                    { name: "Audrey Lewellen", did: "built Google Maps/Search checks and adverse-news screening" },
                    { name: "Morgan Stuart", did: "built the Dun & Bradstreet integration, conflict-of-interest checks, and risk scoring" },
                    { name: "Zach Riiff", did: "built the vendor record backend and external check orchestration" },
                    { name: "Arshdeep Kaur", did: "built external data-source API integrations" },
                    { name: "Jonathan Zhang", did: "built Secretary of State and OFAC lookups" },
                ],
            },
            {
                quote: "We were delighted to partner with the Generative AI at Cornell team on these two projects which show the tremendous capabilities of these talented Cornell students to use emerging new Agentic AI technology to improve long-standing business models in banking and finance.",
                by: "Bill Verhelle, CEO of QuickFi (Cornell Law '98)",
            },
            { h: "Spring 2026" },
            "QuickFi brought us back the following year, and Mateo, Brandon, and Eddie expanded the vendor screening pipeline.",
            { links: [{ label: "Read the original case study (PDF)", href: "https://drive.google.com/file/d/1Pu6QSW2ClZg3em3bRcolzeS73srP9z-p/view" }] },
        ],
    },
];
