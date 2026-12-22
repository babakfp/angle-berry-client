<script lang="ts">
    import { Drawer } from "@ark-ui/svelte/drawer"
    import IconBellSimpleRegular from "phosphor-icons-svelte/IconBellSimpleRegular.svelte"
    import IconChatCenteredRegular from "phosphor-icons-svelte/IconChatCenteredRegular.svelte"
    import { page } from "$app/state"
    import NotificationBlob from "#/components/NotificationBlob.svelte"
    import { unseenEventsLength } from "#/stores/events.svelte.ts"
    import { unreadMessagesLength } from "#/stores/messages.svelte.ts"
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
        pbEvents,
        pbMessages,
    }: {
        loggedInUser: UsersResponse
        tiers: TiersResponse[]
        pbEvents: ListResult<RealtimeEventsResponse>
        pbMessages: ListResult<RealtimeMessagesResponse>
    } = $props()

    const isHome = $derived(page.url.pathname === "/")
</script>

<header class="h-header bg-background sticky top-0 z-50 overflow-x-clip shadow">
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
            <EventsMenu {loggedInUser} {pbEvents}>
                {#snippet Trigger()}
                    <Drawer.Trigger
                        class="outline-inset relative flex items-center px-2 text-2xl duration-150 hover:text-gray-50"
                        title="Notifications"
                    >
                        <IconBellSimpleRegular />
                        {#if unseenEventsLength._}
                            <NotificationBlob>
                                {unseenEventsLength._}
                            </NotificationBlob>
                        {/if}
                    </Drawer.Trigger>
                {/snippet}
            </EventsMenu>

            <ChatMenu {loggedInUser} {pbMessages}>
                {#snippet Trigger()}
                    <Drawer.Trigger
                        class="outline-inset relative flex items-center px-2 text-2xl duration-150 hover:text-gray-50"
                        title="Chat"
                    >
                        <IconChatCenteredRegular />
                        {#if unreadMessagesLength._}
                            <NotificationBlob>
                                {unreadMessagesLength._}
                            </NotificationBlob>
                        {/if}
                    </Drawer.Trigger>
                {/snippet}
            </ChatMenu>

            <UserMenu {loggedInUser} {tiers} />
        </div>
    </div>
</header>
