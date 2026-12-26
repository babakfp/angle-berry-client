<script lang="ts">
    import type { Snippet } from "svelte"
    import type { HTMLInputAttributes } from "svelte/elements"
    import Description from "#/components/form/Description.svelte"
    import InputNumberButtons from "#/components/form/InputNumberButtons.svelte"
    import Label from "#/components/form/Label.svelte"
    import InputNative from "./InputNative.svelte"

    let {
        label,
        value = $bindable(""),
        error,
        buttons,
        ...rest
    }: HTMLInputAttributes & {
        label?: string
        error?: string
        buttons?: Snippet
    } = $props()
</script>

{#snippet buttonsInner()}
    {#if rest.type === "number"}
        <InputNumberButtons bind:value min={Number(rest.min)} max={Number()} />
    {:else if buttons}
        {@render buttons()}
    {/if}
{/snippet}

<div class="group grid">
    {#if label}
        <Label
            class="justify-self-start"
            {label}
            required={rest.required}
            for={rest.name}
        />
    {/if}

    <div class="relative mt-0.5">
        <InputNative {...rest} bind:value />

        <div
            class="bg-background hide focus-within:show group-hover:show peer-focus:show absolute top-0.5 right-0.5 bottom-0.5 flex h-[calc(calc(100%-4px))] items-center rounded-r px-1.5 duration-150"
        >
            {@render buttonsInner()}
        </div>
    </div>

    {#if error}
        <Description variant="error" class="mt-1">{error}</Description>
    {/if}
</div>
