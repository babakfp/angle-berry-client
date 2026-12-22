<script lang="ts">
    import { Menu } from "@ark-ui/svelte/menu"
    import type { Component } from "svelte"
    import type { ClassValue } from "svelte/elements"

    let {
        title,
        value = title,
        disabled,
        closeOnSelect,
        class: class_,
        Icon,
        onSelect,
    }: {
        title: string
        value?: string
        disabled?: boolean
        closeOnSelect?: boolean
        class?: ClassValue
        Icon: Component
        onSelect: () => void
    } = $props()
</script>

<Menu.Item
    class={[
        class_,
        "flex h-8.5 w-full items-center gap-2 rounded pr-3 pl-2 data-highlighted:bg-gray-700",
        { "pointer-events-none opacity-25": disabled },
    ]}
    {value}
    {disabled}
    {closeOnSelect}
    {onSelect}
>
    <div class="flex text-sm sm:text-base">
        <Icon />
    </div>
    <span>{title}</span>
</Menu.Item>
