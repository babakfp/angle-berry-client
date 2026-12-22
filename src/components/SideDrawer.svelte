<script lang="ts">
    import { Drawer } from "@ark-ui/svelte/drawer"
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
        onOpenChange?: Drawer.RootProps["onOpenChange"]
        Trigger: Snippet
        children: Snippet
    } = $props()

    let open = $state(false)

    beforeNavigate(({ shallow, type }) => {
        if (shallow && type === "goto") return

        return (open = false)
    })
</script>

<Drawer.Root bind:open modal={false} {onOpenChange}>
    {@render Trigger()}
    <Portal>
        <!-- TODO: --z-index -->
        <Drawer.Backdrop
            class={[
                "sm:top-header fixed inset-0 top-0 z-40 bg-[black]/40",
                "data-[state=open]:animate-in data-[state=open]:fade-in",
                "data-[state=closed]:animate-out data-[state=closed]:fade-out",
            ]}
        />
        <Drawer.Positioner>
            <Drawer.Content
                class={[
                    "bg-background fixed inset-0 z-50 grid h-dvh",
                    "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:slide-in-from-bottom-4",
                    "data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:slide-out-to-bottom-4",
                    "sm:top-header sm:h-dvh-minus-header sm:left-auto sm:z-40 sm:w-96",
                    "sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:slide-in-from-right-4",
                    "sm:data-[state=closed]:slide-out-to-bottom-0 sm:data-[state=closed]:slide-out-to-right-4",
                    classContent,
                ]}
            >
                <!-- <Drawer.Grabber>
                    <Drawer.GrabberIndicator />
                </Drawer.Grabber> -->
                <Drawer.CloseTrigger
                    class="bg-background outline-inset sticky top-0 z-1 flex h-14 w-full items-center justify-between self-start border-b border-gray-50/5 px-4 sm:hidden"
                >
                    <Drawer.Title>{title || "Close"}</Drawer.Title>
                    <IconXRegular class="text-2xl" />
                </Drawer.CloseTrigger>

                {@render children()}
            </Drawer.Content>
        </Drawer.Positioner>
    </Portal>
</Drawer.Root>
