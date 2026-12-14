---
name: lazyweb-search-flows
description: Study complete multi-step product flows to evaluate sequencing, decision points, and UX patterns.
---

# Lazyweb Search Flows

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
Pass `skill: "lazyweb-search-flows"` and the local
[source version](../lazyweb-support/VERSION) when the live schema accepts
the corresponding fields. This subset has no full-pack integrity marker.

Call `lazyweb_search_flows` with the approved journey scope. Keep the
returned `agentic_search_id` across refinements and related screen searches.
Use stable `result_ref` values and preserve journey order. Explain which steps
or transitions inform the evaluation and cite the relevant examples.

When the user requests a saved research result, call
`lazyweb_agentic_search_finalize` with that session ID and the ordered
references. If `agentic_search_saved` is false, report the unsaved result.
Keep the private `open_url` out of output and share only the private result
`url` with the requesting user. Public sharing is handled by the signed-in
user in Lazyweb.
