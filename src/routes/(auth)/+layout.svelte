<script lang="ts">
    import type { Snippet } from "svelte"
    import AnimatePageNavigation from "#/components/AnimatePageNavigation.svelte"
    import { ensureLoggedOut } from "./data.remote.ts"

    let {
        children,
    }: {
        children: Snippet
    } = $props()

    const authState = $derived(await ensureLoggedOut())
</script>

<div class="container">
    <AnimatePageNavigation
        class="mx-auto min-h-dvh max-w-sm content-center pt-8 pb-32"
    >
        {@render children()}
    </AnimatePageNavigation>
</div>
