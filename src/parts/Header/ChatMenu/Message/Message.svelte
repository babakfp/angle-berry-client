<script lang="ts">
    import { Menu } from "@ark-ui/svelte/menu"
    import IconCheckSquareRegular from "phosphor-icons-svelte/IconCheckSquareRegular.svelte"
    import IconSquareRegular from "phosphor-icons-svelte/IconSquareRegular.svelte"
    import { highlightAnimate } from "#/utilities/highlightAnimate.ts"
    import type {
        RealtimeMessagesResponse,
        UsersResponse,
    } from "#/utilities/pb/index.ts"
    import { shrinkHeight } from "#/utilities/shrinkHeight.ts"
    import MessageDateAndTime from "./MessageDateAndTime.svelte"
    import MessageReplyPreview from "./MessageReplyPreview.svelte"

    let {
        loggedInUser,
        message,
        showSenderName = true,
        isSelected = false,
        hasSelection = false,
        isContextMenuOpen = false,
        onToggleSelection,
        onOpenContextMenu,
        onCloseContextMenu,
    }: {
        loggedInUser: UsersResponse
        message: RealtimeMessagesResponse
        showSenderName?: boolean
        isSelected?: boolean
        hasSelection?: boolean
        isContextMenuOpen?: boolean
        onToggleSelection: (messageId: string) => void
        onOpenContextMenu: () => void
        onCloseContextMenu: () => void
    } = $props()

    const isCurrentUser = $derived(message.expand.user.id === loggedInUser.id)

    let interval = $state<ReturnType<typeof setInterval>>()

    let highlight = $state<HTMLDivElement>()

    const animateHighlight = () => {
        if (highlight) {
            interval = highlightAnimate(highlight, interval)
        }
    }

    const handleClick = (e: MouseEvent) => {
        if (hasSelection) {
            onToggleSelection(message.id)
        } else if ("pointerType" in e && e.pointerType !== "mouse") {
            if (isContextMenuOpen) {
                onCloseContextMenu()
                return
            }
            // Ark opens on right-click or long-press, so fake a right-click for taps
            e.currentTarget!.dispatchEvent(
                new MouseEvent("contextmenu", {
                    bubbles: true,
                    cancelable: true,
                    clientX: e.clientX,
                    clientY: e.clientY,
                }),
            )
        }
    }
</script>

<li
    id={message.id}
    class={["w-full cursor-context-menu", { "ml-auto": isCurrentUser }]}
>
    <Menu.ContextTrigger value={message.id}>
        {#snippet asChild(props)}
            <div
                {...props({
                    oncontextmenu: () => {
                        animateHighlight()
                        onOpenContextMenu()
                    },
                })}
                class={[
                    "relative grid gap-1.5 px-4 py-2",
                    {
                        "bg-gray-700/25": isSelected,
                        "border-r-2": isSelected && isCurrentUser,
                        "border-l-2": isSelected && !isCurrentUser,
                    },
                ]}
                transition:shrinkHeight={{ duration: 200 }}
            >
                <div
                    bind:this={highlight}
                    class="reply-highlight absolute inset-0 -z-1 bg-gray-50/10 opacity-0 duration-150 ease-in-out"
                ></div>

                {#if !isCurrentUser && showSenderName}
                    <span
                        class="text-2xs font-semibold text-gray-500 uppercase"
                    >
                        {message.expand.user.username}
                        {message.expand.user.isAdmin ? "- admin" : ""}
                    </span>
                {/if}

                <div
                    class={[
                        "message-content-wrapper relative z-1 max-w-80 rounded overflow-hidden bg-gray-700 break-words shadow",
                        isCurrentUser ?
                            "justify-self-end rounded-br-[2px] text-gray-50"
                        :   "justify-self-start rounded-tl-[2px]",
                    ]}
                >
                    {#if message.expand?.repliedTo}
                        {const msg = $derived(message.expand?.repliedTo)}
                        <MessageReplyPreview
                            id={msg.id}
                            username={msg.expand.user.username}
                            content={msg.content}
                        />
                    {/if}

                    <div
                        class="py-2 pr-4 pl-3 select-text"
                        onclick={handleClick}
                    >
                        {@html message.content}
                    </div>
                </div>

                <MessageDateAndTime
                    {isCurrentUser}
                    created={message.created}
                    updated={message.updated}
                />

                {#if hasSelection}
                    <div
                        class={[
                            "absolute bottom-6 flex text-xl text-gray-50",
                            isCurrentUser ? "left-4" : "right-4",
                        ]}
                    >
                        {#if isSelected}
                            <IconCheckSquareRegular />
                        {:else}
                            <IconSquareRegular />
                        {/if}
                    </div>
                {/if}

                <div class="absolute inset-0" onclick={handleClick}></div>
            </div>
        {/snippet}
    </Menu.ContextTrigger>
</li>
