import type {
    ListResult,
    RealtimeEventsResponse,
} from "#/utilities/pb/index.ts"

export const events = $state<{
    _: ListResult<RealtimeEventsResponse> | undefined
}>({
    _: undefined,
})

export const unseenEventsLength = $state({ _: 0 })
