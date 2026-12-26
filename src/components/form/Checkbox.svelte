<script lang="ts">
    import IconCheckSquareRegular from "phosphor-icons-svelte/IconCheckSquareRegular.svelte"
    import IconSquareRegular from "phosphor-icons-svelte/IconSquareRegular.svelte"
    import type {
        ChangeEventHandler,
        ClassValue,
        HTMLInputAttributes,
    } from "svelte/elements"
    import Description from "./Description.svelte"

    let {
        class: class_,
        checked = $bindable(),
        value = "on",
        group = $bindable([]),
        disabled,
        readonly,
        name,
        label,
        error,
        onchange,
        ...rest
    }: HTMLInputAttributes & {
        class?: ClassValue
        checked?: boolean
        value?: string
        group?: string[]
        disabled?: boolean
        readonly?: boolean
        name?: string
        label?: string
        error?: string
        onchange?: ChangeEventHandler<HTMLInputElement>
    } = $props()

    const handleGroup = (checked: boolean) => {
        if (checked) {
            if (!group.includes(value)) {
                group = [...group, value]
            }
        } else {
            if (group.includes(value)) {
                group = group.filter((item: string) => item !== value)
            }
        }
    }

    const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
        handleGroup(event.currentTarget.checked)
        onchange?.(event)
    }
</script>

<div class="grid">
    <label
        class={[
            class_,
            "inline-flex items-center gap-2 hover:text-gray-50",
            { "pointer-events-none opacity-50": disabled || readonly },
        ]}
    >
        <div
            class="inline-flex [&:has(input:focus-visible)]:outline-2 [&:has(input:focus-visible)]:outline-[orange]"
        >
            <input
                class="pointer-events-none absolute opacity-0"
                type="checkbox"
                bind:checked
                onchange={handleChange}
                {value}
                {disabled}
                {name}
                {...rest}
                tabindex={readonly ? -1 : undefined}
            />

            {#if checked}
                <IconCheckSquareRegular class="text-xl" />
            {:else}
                <IconSquareRegular class="text-xl" />
            {/if}
        </div>

        {#if label}
            <span>{label}</span>
        {/if}
    </label>

    {#if error}
        <Description variant="error" class="mt-1">{error}</Description>
    {/if}
</div>
