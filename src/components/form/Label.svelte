<script lang="ts">
    import type {
        ClassValue,
        HTMLInputAttributes,
        HTMLLabelAttributes,
    } from "svelte/elements"

    let {
        for: for_,
        label,
        required,
        class: class_,
    }: {
        for?: HTMLLabelAttributes["for"]
        label: string
        required?: HTMLInputAttributes["required"]
        class?: ClassValue
    } = $props()
</script>

<label class={[class_, "text-sm"]} for={for_}>
    <span>{label}</span>

    {#if required}
        <span class="text-gray-500">*</span>
    {/if}
</label>
