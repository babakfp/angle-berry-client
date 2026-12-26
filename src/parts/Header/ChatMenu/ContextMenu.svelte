<script lang="ts">
    import { Menu } from "@ark-ui/svelte/menu"
    import { Portal } from "@ark-ui/svelte/portal"
    import IconArrowUUpLeftRegular from "phosphor-icons-svelte/IconArrowUUpLeftRegular.svelte"
    import IconCheckSquareRegular from "phosphor-icons-svelte/IconCheckSquareRegular.svelte"
    import IconXSquareRegular from "phosphor-icons-svelte/IconXSquareRegular.svelte"
    import IconCheckRegular from "phosphor-icons-svelte/IconCheckRegular.svelte"
    import IconCopySimpleRegular from "phosphor-icons-svelte/IconCopySimpleRegular.svelte"
    import IconPencilSimpleRegular from "phosphor-icons-svelte/IconPencilSimpleRegular.svelte"
    import IconTrashSimpleRegular from "phosphor-icons-svelte/IconTrashSimpleRegular.svelte"
    import type { Snippet } from "svelte"
    import type {
        ListResult,
        RealtimeMessagesResponse,
        UsersResponse,
    } from "#/utilities/pb/index.ts"
    import {
        contextMenuTargetMessage,
        isContextMenuOpen,
        isReplying,
        messageIdsToDelete,
        messageIdToEdit,
        messageInputElement,
        replyTargetMessage,
        selectedMessageIds,
    } from "./chatStates.svelte"
    import MessageContextMenuItem from "./MessageContextMenuItem.svelte"

    let {
        loggedInUser,
        messages,
        children,
    }: {
        loggedInUser: UsersResponse
        messages: ListResult<RealtimeMessagesResponse> | undefined
        children?: Snippet
    } = $props()

    let triggerValue = $state<string | null>(null)
    let copyTimeoutId = $state<ReturnType<typeof setTimeout>>()
    let shouldFocusInput = false

    const target = $derived(
        messages?.items.find((msg) => msg.id === triggerValue),
    )
    const hasSelection = $derived(selectedMessageIds._.length > 0)
    const isTargetSelected = $derived(
        !!target && selectedMessageIds._.includes(target.id),
    )
    const isOwnTarget = $derived(target?.expand.user.id === loggedInUser.id)

    $effect(() => {
        contextMenuTargetMessage._ = target
    })

    const resetCopyState = () => {
        clearTimeout(copyTimeoutId)
        copyTimeoutId = undefined
    }

    const replyMessage = () => {
        if (!target) return
        isReplying._ = true
        replyTargetMessage._ = target
        messageIdToEdit._ = undefined
        shouldFocusInput = true
    }

    const editMessage = () => {
        if (!target) return
        messageIdToEdit._ = target.id
        isReplying._ = false
        shouldFocusInput = true
    }

    const copyMessage = async () => {
        let text = target?.content ?? ""
        if (hasSelection) {
            text = (messages?.items ?? [])
                .filter((msg) => selectedMessageIds._.includes(msg.id))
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
            isContextMenuOpen._ = false
            copyTimeoutId = undefined
        }, 1000)
    }

    const deleteMessages = () => {
        if (!target) return
        messageIdsToDelete._ = hasSelection ? selectedMessageIds._ : [target.id]
    }

    const selectMessage = () => {
        if (!target) return
        selectedMessageIds._ = [...selectedMessageIds._, target.id]
    }

    const clearSelection = () => {
        selectedMessageIds._ = []
    }

    $effect(() => {
        if (isContextMenuOpen._) shouldFocusInput = false
    })
</script>

<svelte:document
    onmouseleave={() => {
        isContextMenuOpen._ = false
        resetCopyState()
    }}
/>

<Menu.Root
    positioning={{
        placement: "bottom-start",
        offset: { mainAxis: -20, crossAxis: 14 },
    }}
    open={isContextMenuOpen._}
    onOpenChange={({ open }) => {
        isContextMenuOpen._ = open
        resetCopyState()
    }}
    {triggerValue}
    onTriggerValueChange={({ value }) => {
        triggerValue = value
        resetCopyState()
    }}
    finalFocusEl={() =>
        shouldFocusInput ? (messageInputElement._ ?? null) : null}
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
