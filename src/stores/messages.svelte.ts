import type {
    ListResult,
    RealtimeMessagesResponse,
} from "#/utilities/pb/index.ts"

export const messages = $state<{
    _: ListResult<RealtimeMessagesResponse> | undefined
}>({
    _: undefined,
})

export const unreadMessagesLength = $state({ _: 0 })
