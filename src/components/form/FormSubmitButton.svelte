<script lang="ts">
    import IconSpinnerRegular from "phosphor-icons-svelte/IconSpinnerRegular.svelte"
    import type { Snippet } from "svelte"
    import type { ClassValue } from "svelte/elements"

    let {
        disabled,
        isLoading,
        class: class_,
        children,
    }: {
        disabled?: boolean
        isLoading?: boolean
        class?: ClassValue
        children?: Snippet
    } = $props()
</script>

<button
    type="submit"
    class={[
        class_,
        "btn btn-brand h-14 w-full will-change-transform active:translate-y-px disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        { "cursor-wait": isLoading },
    ]}
    disabled={disabled || isLoading}
>
    {@render children?.()}
    {#if isLoading}
        <IconSpinnerRegular class="animate-spin text-2xl" />
    {/if}
</button>
