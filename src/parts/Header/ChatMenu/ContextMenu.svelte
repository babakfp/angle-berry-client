<script lang="ts">
    import { Menu } from "@ark-ui/svelte/menu"
    import { Portal } from "@ark-ui/svelte/portal"
    import IconArrowUUpLeftRegular from "phosphor-icons-svelte/IconArrowUUpLeftRegular.svelte"
    import IconCheckRegular from "phosphor-icons-svelte/IconCheckRegular.svelte"
    import IconCheckSquareRegular from "phosphor-icons-svelte/IconCheckSquareRegular.svelte"
    import IconCopySimpleRegular from "phosphor-icons-svelte/IconCopySimpleRegular.svelte"
    import IconPencilSimpleRegular from "phosphor-icons-svelte/IconPencilSimpleRegular.svelte"
    import IconTrashSimpleRegular from "phosphor-icons-svelte/IconTrashSimpleRegular.svelte"
    import IconXSquareRegular from "phosphor-icons-svelte/IconXSquareRegular.svelte"
    import type { Snippet } from "svelte"
    import type {
        ListResult,
        RealtimeMessagesResponse,
        UsersResponse,
    } from "#/utilities/pb/index.ts"
    import MessageContextMenuItem from "./MessageContextMenuItem.svelte"

    let {
        loggedInUser,
        messages,
        children,
        onEditMessage,
        isContextMenuOpen = $bindable(false),
        contextMenuTargetMessage = $bindable(),
        isReplying = $bindable(false),
        messageIdsToDelete = $bindable([]),
        messageIdToEdit = $bindable(),
        messageInputElement = $bindable(),
        replyTargetMessage = $bindable(),
        selectedMessageIds = $bindable([]),
    }: {
        loggedInUser: UsersResponse
        messages: ListResult<RealtimeMessagesResponse> | undefined
        children?: Snippet
        onEditMessage: (message: RealtimeMessagesResponse) => void
        isContextMenuOpen?: boolean
        contextMenuTargetMessage?: RealtimeMessagesResponse | undefined
        isReplying?: boolean
        messageIdsToDelete?: string[]
        messageIdToEdit?: string | undefined
        messageInputElement?: HTMLTextAreaElement | undefined
        replyTargetMessage?: RealtimeMessagesResponse | undefined
        selectedMessageIds?: string[]
    } = $props()

    let triggerValue = $state<string | null>(null)
    let copyTimeoutId = $state<ReturnType<typeof setTimeout>>()
    let shouldFocusInput = false

    const target = $derived(
        messages?.items.find((msg) => msg.id === triggerValue),
    )
    const hasSelection = $derived(selectedMessageIds.length > 0)
    const isTargetSelected = $derived(
        !!target && selectedMessageIds.includes(target.id),
    )
    const isOwnTarget = $derived(target?.expand.user.id === loggedInUser.id)

    const resetCopyState = () => {
        clearTimeout(copyTimeoutId)
        copyTimeoutId = undefined
    }

    const replyMessage = () => {
        if (!target) return
        isReplying = true
        replyTargetMessage = target
        messageIdToEdit = undefined
        shouldFocusInput = true
    }

    const editMessage = () => {
        if (!target) return
        onEditMessage(target)
        shouldFocusInput = true
    }

    const copyMessage = async () => {
        let text = target?.content ?? ""
        if (hasSelection) {
            text = (messages?.items ?? [])
                .filter((msg) => selectedMessageIds.includes(msg.id))
                .sort(
                    (a, b) =>
                        new Date(a.created).getTime()
                        - new Date(b.created).getTime(),
                )
                .map((msg) => `${msg.expand.user.username}\n${msg.content}`)
                .join("<br><br>---<br><br>")
                .concat("<br><br>")
        }
        await navigator.clipboard.writeText(text.replaceAll("<br>", "\n"))
        copyTimeoutId = setTimeout(() => {
            isContextMenuOpen = false
            copyTimeoutId = undefined
        }, 1000)
    }

    const deleteMessages = () => {
        if (!target) return
        messageIdsToDelete = hasSelection ? selectedMessageIds : [target.id]
    }

    const selectMessage = () => {
        if (!target) return
        selectedMessageIds = [...selectedMessageIds, target.id]
    }

    const clearSelection = () => {
        selectedMessageIds = []
    }
</script>

<svelte:document
    onmouseleave={() => {
        isContextMenuOpen = false
        resetCopyState()
    }}
/>

<Menu.Root
    positioning={{
        placement: "bottom-start",
        offset: { mainAxis: -20, crossAxis: 14 },
    }}
    open={isContextMenuOpen}
    onOpenChange={({ open }) => {
        isContextMenuOpen = open
        if (open) shouldFocusInput = false
        resetCopyState()
    }}
    {triggerValue}
    onTriggerValueChange={({ value }) => {
        triggerValue = value
        contextMenuTargetMessage = messages?.items.find(
            (message) => message.id === value,
        )
        resetCopyState()
    }}
    finalFocusEl={() =>
        shouldFocusInput ? (messageInputElement ?? null) : null}
>
    {@render children?.()}

    <Portal>
        <Menu.Positioner class="z-30">
            <Menu.Content
                class="max-h-56 max-w-48 min-w-36 overflow-y-auto overscroll-y-contain rounded bg-gray-600 p-1 text-xs shadow outline-hidden"
            >
                {#if target}
                    {#if !hasSelection || !isTargetSelected}
                        <MessageContextMenuItem
                            title="Reply"
                            Icon={IconArrowUUpLeftRegular}
                            onSelect={replyMessage}
                        />
                    {/if}
                    {#if isOwnTarget && !hasSelection}
                        <MessageContextMenuItem
                            title="Edit"
                            Icon={IconPencilSimpleRegular}
                            onSelect={editMessage}
                        />
                    {/if}
                    {#if !hasSelection || isTargetSelected}
                        <MessageContextMenuItem
                            value="copy"
                            title={copyTimeoutId ? "Copied"
                            : hasSelection ? "Copy Selected as Text"
                            : "Copy Text"}
                            Icon={copyTimeoutId ? IconCheckRegular : (
                                IconCopySimpleRegular
                            )}
                            disabled={!!copyTimeoutId}
                            closeOnSelect={false}
                            onSelect={copyMessage}
                        />
                    {/if}
                    {#if isOwnTarget && (!hasSelection || isTargetSelected)}
                        <MessageContextMenuItem
                            title={hasSelection ? "Delete Selected" : "Delete"}
                            Icon={IconTrashSimpleRegular}
                            onSelect={deleteMessages}
                        />
                    {/if}
                    {#if !isTargetSelected}
                        <MessageContextMenuItem
                            title="Select"
                            Icon={IconCheckSquareRegular}
                            onSelect={selectMessage}
                        />
                    {/if}
                    {#if hasSelection}
                        <MessageContextMenuItem
                            title="Clear Selection"
                            Icon={IconXSquareRegular}
                            onSelect={clearSelection}
                        />
                    {/if}
                {/if}
            </Menu.Content>
        </Menu.Positioner>
    </Portal>
</Menu.Root>
