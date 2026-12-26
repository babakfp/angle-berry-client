<script lang="ts">
    import { Dialog } from "@ark-ui/svelte/dialog"
    import { Portal } from "@ark-ui/svelte/portal"
    import type { Snippet } from "svelte"

    let {
        title,
        description,
        open = false,
        onOpenChange,
        fullSize = false,
        children,
        actions,
    }: {
        title?: string
        description?: string
        open?: boolean
        onOpenChange?: (open: boolean) => void
        fullSize?: boolean
        children?: Snippet
        actions?: Snippet
    } = $props()
</script>

<Dialog.Root {open} onOpenChange={({ open }) => onOpenChange?.(open)}>
    <Portal>
        <Dialog.Backdrop class="bg-background/50 fixed inset-0 z-25" />
        <Dialog.Positioner
            class={[
                "fixed inset-0 z-25 flex h-dvh w-dvw items-center justify-center",
                fullSize ? "p-0 sm:p-8" : "p-8",
            ]}
        >
            <Dialog.Content
                class={[
                    "grid max-h-full gap-6 overflow-y-auto overscroll-y-contain bg-gray-700 drop-shadow",
                    fullSize ? "h-full w-full sm:rounded" : "max-w-md rounded",
                ]}
            >
                <div class="grid gap-4 p-6 pb-0">
                    {#if title}
                        <Dialog.Title class="text-lg">{title}</Dialog.Title>
                    {/if}
                    {#if description}
                        <Dialog.Description>{description}</Dialog.Description>
                    {/if}

                    {@render children?.()}
                </div>

                <div
                    class="sticky bottom-0 flex justify-end gap-2 self-end border-t border-gray-600 bg-gray-700 px-6 py-4"
                >
                    {@render actions?.()}
                </div>
            </Dialog.Content>
        </Dialog.Positioner>
    </Portal>
</Dialog.Root>
