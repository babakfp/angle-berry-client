<script lang="ts">
    import type { Snippet } from "svelte"
    import { ensureLoggedInAdmin } from "./data.remote.ts"

    let { children }: { children: Snippet } = $props()

    const authorization = $derived(await ensureLoggedInAdmin())
</script>

{@render children()}
