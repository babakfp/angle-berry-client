<script lang="ts">
    import type { ClassValue } from "svelte/elements"
    import type { RemoteFormIssue } from "$app/server"
    import Description from "#/components/form/Description.svelte"

    let {
        issues,
        class: class_,
    }: {
        issues?: RemoteFormIssue[]
        class?: ClassValue
    } = $props()
</script>

{#if issues?.length}
    {#if issues.length > 1}
        <ul class={["pl-list-inside list-disc", class_]}>
            {#each issues as issue}
                <li>
                    <Description variant="error">
                        {issue.message}
                    </Description>
                </li>
            {/each}
        </ul>
    {:else}
        <Description variant="error" class={class_}>
            {issues[0].message}
        </Description>
    {/if}
{/if}
