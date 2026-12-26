<script lang="ts">
    import IconSpinnerRegular from "phosphor-icons-svelte/IconSpinnerRegular.svelte"
    import Dialog from "#/components/Dialog.svelte"
    import { pb } from "#/states/pb.svelte.ts"
    import type {
        ListResult,
        RealtimeMessagesResponse,
    } from "#/utilities/pb/index.ts"

    let {
        messages = $bindable(),
        contextMenuTargetMessage = $bindable(),
        isReplying = $bindable(false),
        messageIdsToDelete = $bindable([]),
        messageIdToEdit = $bindable(),
        selectedMessageIds = $bindable([]),
    }: {
        messages: ListResult<RealtimeMessagesResponse> | undefined
        contextMenuTargetMessage?: RealtimeMessagesResponse | undefined
        isReplying?: boolean
        messageIdsToDelete?: string[]
        messageIdToEdit?: string | undefined
        selectedMessageIds?: string[]
    } = $props()

    let isDeletingMessage = $state(false)
    let isDeletePopupOpen = $state(false)
    $effect(() => {
        isDeletePopupOpen = !!messageIdsToDelete.length
    })
    $effect(() => {
        if (!isDeletePopupOpen && messageIdsToDelete.length)
            messageIdsToDelete = []
    })

    const handleDelete = async () => {
        try {
            const isMessageDeleted = await Promise.all(
                messageIdsToDelete.map((messageId) =>
                    pb._.collection("messages").delete(messageId),
                ),
            )

            isDeletingMessage = true

            if (isMessageDeleted) {
                isDeletingMessage = false
                messageIdsToDelete = []
                selectedMessageIds = []
                messageIdToEdit = undefined
                isReplying = false

                // Remove other messages reply preview to that deleted message
                if (messages) {
                    messages.items = messages.items.map((msg) => {
                        if (
                            msg.repliedTo
                            && msg.repliedTo === contextMenuTargetMessage?.id
                        ) {
                            msg.repliedTo = ""
                            msg.expand.repliedTo = undefined
                        }
                        return msg
                    })
                }
            }
        } catch (error) {
            console.error(error)
            isDeletingMessage = false
            messageIdsToDelete = []
            messageIdToEdit = undefined
            isReplying = false
        }
    }
</script>

<Dialog
    title="Delete message"
    description="Are you sure you want to delete this message?"
    bind:isOpen={isDeletePopupOpen}
>
    {#snippet actions()}
        <button
            type="button"
            class="btn btn-gray"
            onclick={() => (messageIdsToDelete = [])}
        >
            Cancel
        </button>
        <button
            type="button"
            class={[
                "btn btn-danger",
                { "pointer-events-none opacity-50": isDeletingMessage },
            ]}
            disabled={isDeletingMessage}
            onclick={handleDelete}
        >
            <span>{isDeletingMessage ? "Deleting" : "Delete"}</span>
            {#if isDeletingMessage}
                <IconSpinnerRegular class="animate-spin" />
            {/if}
        </button>
    {/snippet}
</Dialog>
