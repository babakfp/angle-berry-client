<script lang="ts">
    import type { Snippet } from "svelte"
    import type { ClassValue } from "svelte/elements"

    let {
        class: class_,
        disabled,
        onClick,
        children,
    }: {
        class: ClassValue
        disabled: boolean
        onClick: () => void
        children: Snippet
    } = $props()
</script>

<button
    type="button"
    class={[
        "outline-inset h-full text-gray-500 duration-150 hover:text-gray-50",
        { "pointer-events-none text-gray-600": disabled },
        class_,
    ]}
    onclick={onClick}
>
    {@render children()}
</button>
