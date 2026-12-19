# Validation report — v0.1.0 source preview

## Performed in the generation environment

- Original A037 TypeScript files copied without editing. Reconstructed A036 and A035 text SHA-256 values match their preserved baselines.
- Strict TypeScript compilation of the original baseline and dependency-free domain/engine files succeeded using the installed TypeScript compiler.
- All 19 original baseline checks passed, including 25 policy sections, canonical counts (21/123/269/606), unique IDs, exact checkpoint and navigation invariants.
- All 16 new standalone core assertions passed, including manifest parity, 14 selected bookmark IDs, module boundaries, previous/forward limits, reference example order, reversible selection, invalid selection and quiz scoring.
- All 25 TypeScript/TSX source files passed syntax/transpile diagnostics. This does not resolve or type-check external package imports. Editable files received compiler-based formatting; the Prettier configuration is included but Prettier itself was unavailable.
- The bundled JSON content is a reconstructed starter topic. Canonical hierarchy and expected outputs are not evidence of full technical review; no C# compilation or execution was performed.

## Not performed

DNS resolution of `registry.npmjs.org` failed. Third-party dependency installation is blocked in this environment. No dependency lockfile is supplied; generate and commit it with the first successful installation on Windows. Full frontend type checking and bundling, ESLint, Prettier, Jest/component test execution, live UI rendering, accessibility verification, service-worker/offline behavior, native Android build and device testing were not performed. Supplied tests and workflows are intended to run after dependency installation. Any build or type errors reported there require correction before release.

This is a source preview. The historical baseline policies remain normative for tutorial authoring, but there is no claim that every presentation/teaching feature has a complete tested implementation in the SPA. No server, cloud service, GitHub repository, API integration, APK or hosted application was provisioned.

## Executed check output

```text
PASS I01 All original sections mapped
PASS I02 Unique canonical IDs
PASS I03 Valid parents
PASS I04 Canonical module order
PASS I05 Canonical counts
PASS I06 Non-teaching and deferred modules
PASS I07 Hierarchy colors match policy
PASS R01 Fresh module selection
PASS R02 Topic-based navigation
PASS R03-state Exact checkpoint and resume contract
PASS R04 Predecessors, later marks and active destination
PASS R05 Reversible active selection
PASS R06-model Explain history computation, not host paint timing
PASS R07-model Subsection checkbox disabled
PASS R08-model No example index entries
PASS R09 Exact highlight, adjacency and arrow directions
PASS R10/R11-model Collapsed defaults; actual interactions untested
PASS R13-model Module boundary
PASS R16 Mandatory reading and common checks
PASS original master and curriculum hashes; 1019 canonical nodes; 19 baseline model checks; JSON parity.
PASS C01 exact checkpoint and 14 selections
PASS C02 manifest matches content
PASS C03 topic owner
PASS C04 previous and forward counts/order
PASS C05 initial bookmark predecessors
PASS C06 preserve later selections
PASS C07 reversible selections
PASS C08 module boundary
PASS C09 no accidental M1/M10 prefix matching
PASS C10 unknown bookmark rejected
PASS C11 quiz scoring
PASS C12 incomplete and invalid quiz rejected
PASS C13 reference example pedagogical order
PASS C14 subsections not bookmarkable
PASS C15 imported document overrides index
PASS C16 first module only marks its root
PASS 16/16 standalone core assertions.
```
