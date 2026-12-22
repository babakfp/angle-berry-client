<script lang="ts">
    import { createListCollection, Select } from "@ark-ui/svelte/select"
    import IconCaretDownRegular from "phosphor-icons-svelte/IconCaretDownRegular.svelte"
    import IconCheckRegular from "phosphor-icons-svelte/IconCheckRegular.svelte"
    import IconCheckSquareRegular from "phosphor-icons-svelte/IconCheckSquareRegular.svelte"
    import IconSquareRegular from "phosphor-icons-svelte/IconSquareRegular.svelte"
    import IconXRegular from "phosphor-icons-svelte/IconXRegular.svelte"
    import IconXSquareRegular from "phosphor-icons-svelte/IconXSquareRegular.svelte"
    import type { ClassValue } from "svelte/elements"
    import Description from "#/components/form/Description.svelte"
    // import { Portal } from "@ark-ui/svelte/portal"
    import Label from "#/components/form/Label.svelte"

    type Item = { value: string; label: string }

    let {
        label,
        items = [],
        value = $bindable(),
        values = $bindable([]),
        multiple,
        error,
        readonly,
        class: class_,
        name,
        required,
        placeholder,
    }: {
        label: string
        items?: Item[]
        error?: string
        readonly?: boolean
        class?: ClassValue
        name?: string
        required?: boolean
        placeholder?: string
    } & (
        | {
              multiple?: false
              value?: Item["value"]
              values?: never
          }
        | {
              multiple: true
              values?: Item["value"][]
              value?: never
          }
    ) = $props()

    const selected = {
        get value() {
            if (multiple) return values
            return value ? [value] : []
        },
        set value(newValue) {
            if (multiple) values = newValue
            else value = newValue[0]
        },
    }

    let collection = $derived(
        createListCollection({
            items: items,
        }),
    )

    let isOpen = $state(false)

    const handleDeselect = (value: Item["value"]) => {
        values = values.filter((v) => v !== value)
    }

    const isSelected = (value: Item["value"]) => {
        return values.some((v) => v === value)
    }

    const selectedItems = $derived(
        selected.value.flatMap(
            (v) => collection.items.find((item) => item.value === v) ?? [],
        ),
    )
</script>

<svelte:window onscroll={() => (isOpen = false)} />
<svelte:document onmouseleave={() => (isOpen = false)} />

<Select.Root
    class={class_}
    {collection}
    bind:value={selected.value}
    bind:open={isOpen}
    {multiple}
    {name}
>
    {#if label}
        <Select.Label class="mb-0.5">
            {#snippet asChild(props)}
                <!-- {...props()}  -->
                <Label {label} {required} />
            {/snippet}
        </Select.Label>
    {/if}

    <div class="grid gap-2">
        <div class="relative">
            {@render Trigger()}
            {@render SelectOptions()}
        </div>

        {#if multiple && values.length}
            {@render SelectedItems()}
        {/if}

        {#if error}
            <Description type="error">{error}</Description>
        {/if}
    </div>

    <Select.HiddenSelect />
</Select.Root>

{#snippet Trigger()}
    <Select.Control>
        <Select.Trigger
            class={[
                "z-2 flex h-11 w-full items-center justify-between rounded bg-gray-700 px-4 hover:bg-gray-600",
                { "pointer-events-none opacity-50": readonly },
            ]}
        >
            <Select.ValueText {placeholder} />
            <div class="flex items-center">
                <Select.ClearTrigger class="flex h-11 items-center px-2">
                    <IconXRegular />
                </Select.ClearTrigger>
                <Select.Indicator>
                    <IconCaretDownRegular class="text-gray-500" />
                </Select.Indicator>
            </div>
        </Select.Trigger>
    </Select.Control>
{/snippet}

{#snippet SelectOptions()}
    <!-- <Portal> -->
    <Select.Positioner class="w-full">
        <Select.Content
            class={[
                "z-1 overflow-hidden rounded-t rounded-b bg-gray-700",
                "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:slide-in-from-top-2",
                "data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:slide-out-to-top-2",
            ]}
        >
            <!-- <Select.ItemGroup>
                    <Select.ItemGroupLabel>Frameworks</Select.ItemGroupLabel> -->
            {#if collection.items.length}
                {#each collection.items as item}
                    <Select.Item class="group first:pt-2 last:pb-2" {item}>
                        <div
                            class="outline-inset flex w-full items-center gap-2 px-4 py-2 text-sm group-hover:bg-gray-600"
                        >
                            {#if multiple}
                                {#if isSelected(item.value)}
                                    <IconCheckSquareRegular class="text-xl" />
                                {:else}
                                    <IconSquareRegular class="text-xl" />
                                {/if}
                            {:else}
                                <!-- <Select.ItemIndicator> -->
                                <IconCheckRegular
                                    class={[
                                        "text-xl",
                                        {
                                            hide: !selectedItems.find(
                                                (i) => i.value === item.value,
                                            ),
                                        },
                                    ]}
                                />
                                <!-- </Select.ItemIndicator> -->
                            {/if}
                            <Select.ItemText>{item.label}</Select.ItemText>
                        </div>
                    </Select.Item>
                {/each}
            {:else}
                <p>Nothing to select.</p>
            {/if}
            <!-- </Select.ItemGroup> -->
        </Select.Content>
    </Select.Positioner>
    <!-- </Portal> -->
{/snippet}

{#snippet SelectedItems()}
    <ul class="flex flex-wrap gap-2">
        {#each selectedItems as item}
            {@render SelectedItem(item)}
        {/each}
    </ul>
{/snippet}

{#snippet SelectedItem(item: Item)}
    <li class="flex items-center rounded bg-gray-700">
        <button
            type="button"
            class="outline-inset flex p-1 text-gray-500 duration-150 hover:text-gray-50 {(
                readonly
            ) ?
                'pointer-events-none opacity-50'
            :   ''}"
            onclick={() => handleDeselect(item.value)}
        >
            <IconXSquareRegular />
        </button>
        <span class="pr-2 text-xs">{item.label}</span>
    </li>
{/snippet}
