<script lang="ts">
    import { page } from "$app/state"
    import type {
        ListResult,
        RealtimeEventsResponse,
        RealtimeMessagesResponse,
        TiersResponse,
        UsersResponse,
    } from "#/utilities/pb/index.ts"
    import ChatMenu from "./ChatMenu/ChatMenu.svelte"
    import EventsMenu from "./EventsMenu/EventsMenu.svelte"
    import UserMenu from "./UserMenu/UserMenu.svelte"

    let {
        loggedInUser,
        tiers,
        events,
        unseenEventsLength,
        messages = $bindable(),
        unreadMessagesLength,
    }: {
        loggedInUser: UsersResponse
        tiers: TiersResponse[]
        events: ListResult<RealtimeEventsResponse> | undefined
        unseenEventsLength: number
        messages: ListResult<RealtimeMessagesResponse> | undefined
        unreadMessagesLength: number
    } = $props()

    const isHome = $derived(page.url.pathname === "/")
</script>

<header
    class="h-header bg-background sticky top-0 z-10 overflow-x-clip shadow sm:z-21"
>
    <div class="container flex h-full justify-between px-0">
        <svelte:element
            this={isHome ? "div" : "a"}
            class={[
                "outline-inset flex items-center px-4 text-gray-50",
                isHome ? "" : "underline",
            ]}
            href={isHome ? undefined : "/"}
        >
            Angle Berry
        </svelte:element>

        <div class="flex">
            <EventsMenu {loggedInUser} {events} {unseenEventsLength} />
            <ChatMenu {loggedInUser} bind:messages {unreadMessagesLength} />
            <UserMenu {loggedInUser} {tiers} />
        </div>
    </div>
</header>
