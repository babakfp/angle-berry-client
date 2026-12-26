<script lang="ts">
    import { Menu } from "@ark-ui/svelte/menu"
    import IconCheckCircleRegular from "phosphor-icons-svelte/IconCheckCircleRegular.svelte"
    import IconCircleRegular from "phosphor-icons-svelte/IconCircleRegular.svelte"
    import { highlightAnimate } from "#/utilities/highlightAnimate.ts"
    import type {
        RealtimeMessagesResponse,
        UsersResponse,
    } from "#/utilities/pb/index.ts"
    import { shrinkHeight } from "#/utilities/shrinkHeight.ts"
    import { isContextMenuOpen, selectedMessageIds } from "../chatStates.svelte"
    import MessageDateAndTime from "./MessageDateAndTime.svelte"
    import MessageReplyPreview from "./MessageReplyPreview.svelte"

    let {
        loggedInUser,
        message,
        showSenderName = true,
    }: {
        loggedInUser: UsersResponse
        message: RealtimeMessagesResponse
        showSenderName?: boolean
    } = $props()

    const isCurrentUser = $derived(message.expand.user.id === loggedInUser.id)

    let interval = $state<number>()

    let highlight = $state<HTMLDivElement>()

    const animateHighlight = () => {
        if (highlight) {
            interval = highlightAnimate(highlight, interval)
        }
    }

    const handleClick = (e: MouseEvent) => {
        if (selectedMessageIds._.length) {
            if (selectedMessageIds._.includes(message.id)) {
                selectedMessageIds._ = selectedMessageIds._.filter(
                    (id) => id !== message.id,
                )
            } else {
                selectedMessageIds._.push(message.id)
            }
            // @ts-expect-error TODO
        } else if (e.pointerType !== "mouse") {
            if (isContextMenuOpen._) {
                isContextMenuOpen._ = false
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
                        isContextMenuOpen._ = true
                    },
                })}
                class={[
                    "relative grid gap-1.5 px-4 py-2",
                    {
                        "bg-blue-400/10": selectedMessageIds._.includes(
                            message.id,
                        ),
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
                        "message-content-wrapper relative z-1 max-w-80 overflow-hidden rounded bg-gray-700 break-words shadow",
                        isCurrentUser ?
                            "justify-self-end rounded-br-[2px] bg-[#7e6dd1]! text-gray-50"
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

                {#if selectedMessageIds._.length}
                    <div
                        class={[
                            "absolute bottom-6 flex text-xl",
                            isCurrentUser ? "left-4" : "right-4",
                        ]}
                    >
                        {#if selectedMessageIds._.includes(message.id)}
                            <IconCheckCircleRegular class="text-green-400" />
                        {:else}
                            <IconCircleRegular />
                        {/if}
                    </div>
                {/if}

                <div class="absolute inset-0" onclick={handleClick}></div>
            </div>
        {/snippet}
    </Menu.ContextTrigger>
</li>

<style>
    @reference "../../../../app.css";

    /* NOTE: This is for when we add markdown support */
    .message-content-wrapper :global(a) {
        @apply break-all;
    }
</style>
