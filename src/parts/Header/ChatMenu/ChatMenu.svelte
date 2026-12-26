<script lang="ts">
    import { Dialog } from "@ark-ui/svelte/dialog"
    import IconChatCenteredRegular from "phosphor-icons-svelte/IconChatCenteredRegular.svelte"
    import IconCheckRegular from "phosphor-icons-svelte/IconCheckRegular.svelte"
    import IconPaperPlaneRightRegular from "phosphor-icons-svelte/IconPaperPlaneRightRegular.svelte"
    import IconSpinnerRegular from "phosphor-icons-svelte/IconSpinnerRegular.svelte"
    import { untrack } from "svelte"
    import toast from "svelte-hot-french-toast"
    import SimpleForm from "#/components/form/SimpleForm.svelte"
    import NotificationBlob from "#/components/NotificationBlob.svelte"
    import SideDrawer from "#/components/SideDrawer.svelte"
    import { pb } from "#/states/pb.svelte.ts"
    import type {
        ListResult,
        RealtimeMessagesResponse,
        UsersResponse,
    } from "#/utilities/pb/index.ts"
    import ContextMenu from "./ContextMenu.svelte"
    import { sendMessage } from "./data.remote.ts"
    import Message from "./Message/Message.svelte"
    import MessageActionPreview from "./MessageActionPreview.svelte"
    import MessageDeleteModal from "./MessageDeleteModal.svelte"

    let {
        loggedInUser,
        messages = $bindable(),
        unreadMessagesLength,
    }: {
        loggedInUser: UsersResponse
        messages: ListResult<RealtimeMessagesResponse> | undefined
        unreadMessagesLength: number
    } = $props()

    let isContextMenuOpen = $state(false)
    let contextMenuTargetMessage = $state<RealtimeMessagesResponse>()
    let messageIdsToDelete = $state<string[]>([])
    let messageIdToEdit = $state<string>()
    let isReplying = $state(false)
    let replyTargetMessage = $state<RealtimeMessagesResponse>()
    let messageInputElement = $state<HTMLTextAreaElement>()
    let selectedMessageIds = $state<string[]>([])

    // TODO: WTF IS THIS!!!
    $effect(() => {
        untrack(() => {
            if (!messages) return

            sendMessage.fields.messageContent.set(
                messages.items
                    .find((msg) => msg.id === messageIdToEdit)
                    ?.content.replaceAll("<br>", "\n") ?? "",
            )
        })
    })

    let isEditingMessage = $state(false)

    $effect(() => {
        isEditingMessage = !!messageIdToEdit
    })

    let isSendingMessage = $state(false)
    const submitMessage = sendMessage.enhance(async (form) => {
        if (sendMessage.fields.messageContent.value() === "") {
            return
        }
        isSendingMessage = true
        messageInputElement?.focus()
        try {
            if (await form.submit()) {
                isReplying = false
                messageIdToEdit = undefined
                sendMessage.fields.messageContent.set("")
                form.element.reset()
            }
        } finally {
            isSendingMessage = false
            // it shows that input is focused after sending, but i do't see the caret in it and can't type
            // SvelteKit also clears the page's text selection in a setTimeout just after moving focus. That runs after your focus() call, and it's what removes the caret.
            setTimeout(() => messageInputElement?.focus())
        }
    })

    let formElement = $state<HTMLFormElement>()
    const replyedMessageId = $derived(
        isReplying ? replyTargetMessage?.id : undefined,
    )

    const shouldShowSenderName = (
        items: RealtimeMessagesResponse[],
        index: number,
    ) =>
        index === items.length - 1
        || items[index].expand.user.id !== items[index + 1]?.expand.user.id

    let isFetchingOlderMessages = $state(false)
    let isFetchingOlderMessagesErrored = $state(false)
    let hasMoreOlderMessages = $state(
        messages ? messages.totalItems > messages.items.length : false,
    )
    const olderMessagesPrefetchDistance = 200
    const fetchOlderMessages = async () => {
        if (!messages || isFetchingOlderMessages || !hasMoreOlderMessages)
            return

        const oldestMessage = messages.items.at(-1)
        if (!oldestMessage) return

        isFetchingOlderMessages = true
        isFetchingOlderMessagesErrored = false

        try {
            const olderMessages = await pb._.collection(
                "messages",
            ).getList<RealtimeMessagesResponse>(1, 50, {
                sort: "-created",
                expand: "user,repliedTo,repliedTo.user",
                filter: `created < "${oldestMessage.created}"`,
            })

            if (messages) {
                const currentMessageIds = new Set(
                    messages.items.map((message) => message.id),
                )
                const newOlderMessages = olderMessages.items.filter(
                    (message) => !currentMessageIds.has(message.id),
                )
                messages = {
                    ...messages,
                    items: [...messages.items, ...newOlderMessages],
                }
            }

            hasMoreOlderMessages =
                olderMessages.totalItems > olderMessages.items.length
        } catch (error) {
            isFetchingOlderMessagesErrored = true
            toast.error(String(error))
        } finally {
            isFetchingOlderMessages = false
        }
    }

    const handleScroll = async (e: Event) => {
        if (!messages) return
        isContextMenuOpen = false

        const messagesListElement = e.currentTarget as HTMLOListElement
        const scrollOffset = Math.abs(messagesListElement.scrollTop)
        const maxScrollOffset =
            messagesListElement.scrollHeight - messagesListElement.clientHeight
        const isNearOldestMessagesEdge =
            scrollOffset + olderMessagesPrefetchDistance >= maxScrollOffset
        if (isFetchingOlderMessages) return
        if (!hasMoreOlderMessages) return
        if (!isNearOldestMessagesEdge) return

        await fetchOlderMessages()
    }
</script>

<SideDrawer
    title="Chat"
    classContent="grid-rows-[auto_1fr_auto] sm:grid-rows-[1fr_auto]"
    onOpenChange={(details) => {
        if (!details.open && messageIdToEdit) {
            messageIdToEdit = undefined
        }
        if (details.open && unreadMessagesLength) {
            unreadMessagesLength = 0
        }
    }}
>
    {#snippet Trigger()}
        <Dialog.Trigger
            class="outline-inset relative flex items-center px-2 text-2xl duration-150 hover:text-gray-50"
            title="Chat"
        >
            <IconChatCenteredRegular />
            {#if unreadMessagesLength}
                <NotificationBlob>
                    {unreadMessagesLength}
                </NotificationBlob>
            {/if}
        </Dialog.Trigger>
    {/snippet}

    {#if messages && messages.items.length}
        <ContextMenu
            {loggedInUser}
            {messages}
            bind:isContextMenuOpen
            bind:contextMenuTargetMessage
            bind:isReplying
            bind:messageIdsToDelete
            bind:messageIdToEdit
            bind:messageInputElement
            bind:replyTargetMessage
            bind:selectedMessageIds
        >
            <ol
                id="messages-wrapper"
                class="flex flex-col-reverse content-start items-start overflow-y-auto overscroll-y-contain py-4 sm:text-sm"
                onscroll={handleScroll}
            >
                {#each messages?.items ?? [] as message, index (message.id)}
                    <Message
                        {loggedInUser}
                        {message}
                        showSenderName={shouldShowSenderName(
                            messages.items,
                            index,
                        )}
                        isSelected={selectedMessageIds.includes(message.id)}
                        hasSelection={selectedMessageIds.length > 0}
                        {isContextMenuOpen}
                        onToggleSelection={(messageId) => {
                            if (selectedMessageIds.includes(messageId)) {
                                selectedMessageIds = selectedMessageIds.filter(
                                    (id) => id !== messageId,
                                )
                            } else {
                                selectedMessageIds = [
                                    ...selectedMessageIds,
                                    messageId,
                                ]
                            }
                        }}
                        onOpenContextMenu={() => {
                            isContextMenuOpen = true
                        }}
                        onCloseContextMenu={() => {
                            isContextMenuOpen = false
                        }}
                    />
                {/each}
                {#if isFetchingOlderMessages || isFetchingOlderMessagesErrored}
                    <div
                        class="mx-auto flex items-center gap-2 px-4 text-gray-500"
                    >
                        {#if isFetchingOlderMessagesErrored}
                            <p>
                                Something went wrong! Maybe refreshing the page
                                can solve the problem.
                            </p>
                            <button type="button" onclick={fetchOlderMessages}>
                                Try again
                            </button>
                        {:else}
                            <p>Fetching older messages</p>
                            <IconSpinnerRegular class="animate-spin text-xl" />
                        {/if}
                    </div>
                {/if}
            </ol>
        </ContextMenu>
    {:else}
        <p class="px-4 py-6 text-center">No messages found!</p>
    {/if}

    <SimpleForm
        class={[
            "bg-background sticky bottom-0 z-1 self-end",
            { "pointer-events-none": isSendingMessage },
        ]}
        {...submitMessage}
        bind:ref={formElement}
    >
        {#if isReplying}
            <MessageActionPreview
                title="Replying to {replyTargetMessage?.expand.user.username}"
                content={replyTargetMessage?.content || ""}
                messageId={replyTargetMessage?.id || ""}
                onClose={() => (isReplying = false)}
                bind:isOpen={isReplying}
            />
        {/if}

        {#if messageIdToEdit}
            <MessageActionPreview
                title="Editing message"
                content={messages?.items.filter(
                    (msg) => msg.id === messageIdToEdit,
                )[0]?.content ?? ""}
                messageId={messageIdToEdit}
                onClose={() => (messageIdToEdit = undefined)}
                isOpen={isEditingMessage}
            />
        {/if}

        <div
            class="relative grid grid-cols-[1fr_auto] border-t border-gray-50/5 shadow-[0_-1px_3px_0_rgb(0_0_0/0.1),0_-1px_2px_-1px_rgb(0_0_0/0.1)]"
        >
            <textarea
                {...sendMessage.fields.messageContent.as("text")}
                class="bg-background outline-inset block field-sizing-content max-h-48 w-full resize-none p-4 placeholder:text-gray-500"
                bind:this={messageInputElement}
                placeholder="Write your message..."
                required
                autocomplete="off"
                onkeypress={(e) => {
                    if (
                        !isSendingMessage
                        && e.ctrlKey
                        && (e.code === "Enter" || e.key === "Enter")
                    ) {
                        formElement?.requestSubmit()
                    }
                }}
                oninput={(e) => {
                    const input = e.currentTarget
                    const value = input.value.trimStart()
                    if (value !== input.value) {
                        input.value = value
                        sendMessage.fields.messageContent.set(value)
                    }
                }}></textarea>
            <button
                type="submit"
                class={[
                    "outline-inset flex items-end hover:bg-gray-50/5 hover:text-gray-50",
                    { "opacity-50": isSendingMessage },
                ]}
                disabled={isSendingMessage}
            >
                <div class="flex min-h-14 items-center px-4 text-2xl">
                    {#if messageIdToEdit}
                        <IconCheckRegular />
                    {:else if isSendingMessage}
                        <IconSpinnerRegular class="animate-spin" />
                    {:else}
                        <IconPaperPlaneRightRegular />
                    {/if}
                </div>
            </button>
        </div>
        <input
            {...sendMessage.fields.replyedMessageId.as(
                "hidden",
                replyedMessageId ?? "",
            )}
        />
        <input
            {...sendMessage.fields.messageIdToEdit.as(
                "hidden",
                messageIdToEdit ?? "",
            )}
        />
    </SimpleForm>

    <MessageDeleteModal
        bind:messages
        bind:contextMenuTargetMessage
        bind:isReplying
        bind:messageIdsToDelete
        bind:messageIdToEdit
        bind:selectedMessageIds
    />
</SideDrawer>
