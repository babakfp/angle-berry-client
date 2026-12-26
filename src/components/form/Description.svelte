<script lang="ts">
    import type { Snippet } from "svelte"
    import type { ClassValue } from "svelte/elements"

    let {
        class: class_,
        variant,
        children,
    }: {
        class?: ClassValue
        variant: "error" | "success"
        children: Snippet
    } = $props()
</script>

<p
    class={[
        class_,
        "text-xs",
        {
            "text-red-400": variant === "error",
            "text-green-400": variant === "success",
        },
    ]}
>
    {@render children()}
</p>
