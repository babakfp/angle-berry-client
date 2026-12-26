<script lang="ts">
    import type { Snippet } from "svelte"
    import type { HTMLFormAttributes } from "svelte/elements"

    let {
        children,
        ref = $bindable(),
        ...rest
    }: {
        children?: Snippet
        ref?: HTMLFormElement
    } & HTMLFormAttributes = $props()
</script>

<form
    bind:this={ref}
    {...rest}
    method="post"
    novalidate
    enctype="multipart/form-data"
>
    {@render children?.()}
</form>
