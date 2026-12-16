# Awab Zemzemi · Engineering portfolio

A portfolio with four project case studies built with the Next.js App Router, TypeScript, Tailwind CSS, and Lucide. The homepage is prerendered at build time. Next.js fetches Bricolage Grotesque and the IBM Plex fonts at build time and serves them with the site.

## Run locally

Use Node.js 22.13 or later within the 22.x release line, with npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check and serve a production build, run:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:smoke
npm start
```

## Continuous integration

GitHub Actions runs **CI → Portfolio checks** on pushes to `main` and pull requests targeting `main`. The Ubuntu runner uses Node.js 22 and npm caching. It installs from the lockfile with `npm ci` and runs lint, type checking, unit tests, the production build, and production smoke tests. To diagnose a failure, open the PR’s **Checks** tab or the repository’s **Actions → CI** page, select the run, and expand the failed step.

### Protect main in GitHub

1. Commit and push this workflow on a branch, then open a pull request targeting `main` so GitHub can register the **Portfolio checks** job.
2. In the repository, open **Settings → Rules → Rulesets → New ruleset → New branch ruleset**. Name it, set enforcement to **Active**, and target `main`.
3. Enable **Require a pull request before merging** and **Require status checks to pass**. Add **Portfolio checks**, selecting **GitHub Actions** as its source if prompted. Keep the bypass list empty if every merge should require CI.
4. Save the ruleset and confirm the PR shows the required check before merging. [GitHub ruleset setup](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository)

## Continuous deployment on Vercel

1. Open **Vercel Dashboard → Add New → Project** and connect GitHub. Grant the Vercel GitHub app access to `awabZemzemi/portfolio`, then select **Import** beside the repository.
2. Use the **Next.js** framework preset and leave the root directory and build settings at their defaults. Use Node.js 22 and the repository’s `build` script. The chess API needs a server runtime. The default public origin is `https://awabzemzemi.live`. For a different domain, set `PORTFOLIO_SITE_URL` before building. Select **Deploy**. [Vercel Node.js settings](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
3. Verify **Project Settings → Environments → Production → Branch Tracking** is set to `main`. Open the production URL from **Deployments** and check the homepage, CV download, chess game, and all four case studies. Verify that `/sitemap.xml` lists five URLs and `/robots.txt` links to it.
4. For subsequent changes, push a feature branch and open a PR to `main`. Vercel creates the preview through its Git integration and surfaces the link on GitHub. When the PR merges, Vercel builds the new `main` commit for production. [Vercel GitHub integration](https://vercel.com/docs/git/vercel-for-github)

Vercel’s Git deployments run independently of GitHub Actions. The protected merge workflow keeps failing changes off `main` while Vercel can still build previews for review.

To connect a domain later, open **Project Settings → Domains**, add a domain you own to the Production environment, and apply the DNS records Vercel provides. Wait for the dashboard to verify the domain. [Vercel domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain)

## Search indexing and evidence

Canonical links, social preview images, robots.txt and the sitemap use `https://awabzemzemi.live` unless overridden with a valid HTTPS origin. Rebuild after changing `PORTFOLIO_SITE_URL`. See [deferred metrics](TO%20BE%20ADDED.md) for the evidence needed before publishing additional results.

The AIOps case study uses the sanitized [Kind capture](docs/aiops-demo/evidence.json), with provenance documented in the [evidence notes](docs/aiops-demo/README.md). Update the JSON only with reviewed evidence.

The 5G Spec Assistant case study uses a [compact comparison](src/config/3gpp-retrieval.json) of two saved runs from the [3GPP project](https://github.com/awabZemzemi/3gpp_rag_sysytem/tree/c341da6b05a73a2bbffa959273cbcd81470f44bc). The BGE baseline comes from `evaluation/results-kaggle` and the Voyage run from the local `evaluation/runs/voyage-hybrid-soft-routing` directory. Both use frozen v1.0 questions and judgments. For each answerable question, keep sections with a positive relevance grade, deduplicate the first ten hits by specification, version, clause number and title, then record each relevant section’s one-based rank in the first five distinct sections. A null rank means a miss. The separate human scores come from `voyage-hybrid-50-10`.

SentinelML uses pinned references to the public runtime and MLOps repositories in `src/config/sentinelml.ts`. Its metrics match saved notebook output on the MLOps `awab` branch. The page documents reproducibility concerns in that notebook and the verification limits around FastAPI and Jenkins retraining. Architecture data lives in `src/components/architecture/sentinel-data.ts`.

## Project structure

```text
src/
  app/
    layout.tsx             Fonts and SEO metadata
    page.tsx               Homepage composition and CV availability
    projects/              AIOps, 5G Spec Assistant, Second Brain, and SentinelML case studies
    globals.css            Design tokens, layouts, and responsive styles
    icon.svg               Portfolio mark
  components/
    brand.tsx              Name and board mark
    content-sections.tsx   About, project board, timeline, and contact
    expertise.tsx          Skill groups and server-rendered Simple Icons
    preview-controls.tsx   Screenshot galleries, note graph and replay controls
    architecture/          Responsive SVG diagrams and viewport-triggered motion
    navigation.tsx         Section navigation and mobile disclosure
  config/
    portfolio.ts           Profile, optional links, projects, and experience
```

## Update your profile and links

Edit `src/config/portfolio.ts`. The `profile` object supplies the name, introduction, and About copy. In `links`, set `email` to a plain email address, and set `github` and `linkedin` to your verified HTTPS profile URLs. Leave any unavailable field as `undefined`.

The public résumé is at `public/cv.pdf`. Use a copy with private contact details removed when replacing it and set `links.cv` to `"/cv.pdf"`. If you keep a different filename, set `links.cv` to the matching root-relative URL. Both download links appear only when the configured file exists. Rebuild after changing content or adding the file.

Add verified roles to `experience` and academic entries to `education`, in display order. Each entry has an ID, role, organization, period and chess piece marker. Optional fields include location, highlights, a result, a technology list and a current role flag. Empty groups are hidden.

## Add a project to the gallery

1. Open the typed `projects` array in `src/config/portfolio.ts`.
2. Append one record with a unique `id`, a working `url`, a title, a short description, a category, and three or four technologies. Select a `piece` and supply a technical `preview`. A `flow` preview accepts four ordered nodes with titles and short details. Extend `ProjectDiagram` when a project needs a different visual.
3. Arrange the records in the desired reading order and run the checks above.

The checkerboard uses two columns from 700px and one below that. Each card places a preview above the project description. A gallery can contain screenshots and an interactive note graph. The AIOps preview replays a saved Kind capture. The SentinelML chart uses illustrative transactions. Both animations play once on entry, support replay and show static content when reduced motion is enabled.

## Project walkthroughs

The four silent clips in `public/demos` load on demand. Each has a text walkthrough in `src/components/project-demo.tsx`.

- AIOps replays the Kind collector evidence in `docs/aiops-demo/evidence.json`. The diagnosis comes from inspecting the test manifest.
- 5G Spec Assistant shows its frontend with the saved A01 response, final hits and source passage from `voyage-hybrid-50-10`.
- Second Brain uses the local frontend with seed notes and sample API responses, followed by the separate Neo4j capture of those notes.
- SentinelML shows the local worker functions with an isolated two-feature Isolation Forest fitted on 512 synthetic examples. The demo threshold is 0.10. This run bypasses MLflow and Kafka.

For each architecture diagram, keep a concrete example on every step and include each selectable component in at least one step. Check the previous, next and replay controls on narrow and wide layouts.
