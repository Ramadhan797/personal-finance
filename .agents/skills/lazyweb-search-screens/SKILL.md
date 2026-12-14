---
name: lazyweb-search-screens
description: Find real product screens and UI patterns to evaluate a specific interface, feature, or design decision.
---

# Lazyweb Search Screens

Use this skill for an authorized design research task. **Figma Page 2 —
Violet Fintech V2.0** is Financuy's sole visual design source. Use external
examples to assess patterns within the approved design. Use generic or
synthetic search terms so queries contain no credentials, financial records,
private Figma links, or unpublished assets.

See the [Lazyweb prerequisites](../lazyweb-support/README.md). If Lazyweb
MCP or the required action is unavailable, report the limitation. Keep
installer, authentication, and update actions outside this workflow.

When the client exposes `lazyweb_discover_tools` and `lazyweb_execute`,
discover each action's live schema before invoking it through the wrapper.
Check the returned `isError`. Call directly advertised tools directly.
Pass `skill: "lazyweb-search-screens"` and the local
[source version](../lazyweb-support/VERSION) when the live schema accepts
the corresponding fields. This subset has no full-pack integrity marker.

Call `lazyweb_search_screens` with the approved search scope. Keep the
returned `agentic_search_id` for each refinement or related flow search.
Select using the returned `result_ref` values. Explain which visible patterns
support the evaluation and cite the relevant examples.

When the user requests a saved research result, call
`lazyweb_agentic_search_finalize` with that session ID and the ordered
references. If `agentic_search_saved` is false, report the unsaved result.
Keep the private `open_url` out of output and share only the private result
`url` with the requesting user. Public sharing is handled by the signed-in
user in Lazyweb.
