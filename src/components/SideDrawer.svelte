<script lang="ts">
    import { Dialog } from "@ark-ui/svelte/dialog"
    import { Portal } from "@ark-ui/svelte/portal"
    import IconXRegular from "phosphor-icons-svelte/IconXRegular.svelte"
    import type { Snippet } from "svelte"
    import type { ClassValue } from "svelte/elements"
    import { beforeNavigate } from "$app/navigation"

    let {
        title,
        classContent,
        onOpenChange,
        Trigger,
        children,
    }: {
        title?: string
        classContent?: ClassValue
        onOpenChange?: Dialog.RootProps["onOpenChange"]
        Trigger: Snippet
        children: Snippet
    } = $props()

    let open = $state(false)

    beforeNavigate(({ shallow, type }) => {
        if (shallow && type === "goto") return

        return (open = false)
    })
</script>

<Dialog.Root
    bind:open
    modal={false}
    closeOnInteractOutside
    {onOpenChange}
    onFocusOutside={(e) => e.preventDefault()}
>
    {@render Trigger()}
    <Portal>
        <Dialog.Backdrop
            class={[
                "sm:top-header fixed inset-0 top-0 bg-[black]/40",
                "data-[state=open]:animate-in data-[state=open]:fade-in",
                "data-[state=closed]:animate-out data-[state=closed]:fade-out",
            ]}
        />
        <Dialog.Positioner>
            <Dialog.Content
                class={[
                    "bg-background fixed inset-0 z-50 grid h-dvh",
                    "data-[state=open]:animate-in data-[state=open]:fade-in",
                    "data-[state=closed]:animate-out data-[state=closed]:fade-out",
                    "sm:top-header sm:h-dvh-minus-header sm:left-auto sm:z-40 sm:w-96",
                    "sm:data-[state=open]:slide-in-from-right-4",
                    "sm:data-[state=closed]:slide-out-to-right-4",
                    classContent,
                ]}
            >
                <Dialog.CloseTrigger
                    class="bg-background outline-inset sticky top-0 z-1 flex h-14 w-full items-center justify-between self-start border-b border-gray-50/5 px-4 sm:hidden"
                >
                    <Dialog.Title>{title || "Close"}</Dialog.Title>
                    <IconXRegular class="text-2xl" />
                </Dialog.CloseTrigger>

                {@render children()}
            </Dialog.Content>
        </Dialog.Positioner>
    </Portal>
</Dialog.Root>
