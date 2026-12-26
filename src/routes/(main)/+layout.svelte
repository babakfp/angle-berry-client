<script lang="ts">
    import { onDestroy, onMount, untrack, type Snippet } from "svelte"
    import AnimatePageNavigation from "#/components/AnimatePageNavigation.svelte"
    import Header from "#/parts/Header/Header.svelte"
    import { pb } from "#/states/pb.svelte.ts"
    import {
        ClientResponseError,
        pbHandleClientResponseError,
        type ListResult,
        type MessagesResponse,
        type RealtimeEventsResponse,
        type RealtimeMessagesResponse,
        type TiersResponse,
        type UsersResponse,
    } from "#/utilities/pb/index.ts"
    import { getMainLayoutData } from "./data.remote.ts"

    let {
        children,
    }: {
        children: Snippet
    } = $props()

    const data = $derived(await getMainLayoutData())

    let events = $state<ListResult<RealtimeEventsResponse> | undefined>()
    let unseenEventsLength = $state(0)
    let messages = $state<ListResult<RealtimeMessagesResponse> | undefined>()
    let unreadMessagesLength = $state(0)

    events = untrack(() => data.events)
    messages = untrack(() => data.messages)

    onMount(async () => {
        try {
            await Promise.all([
                pb._.collection("messages").subscribe(
                    "*",
                    async (e) => {
                        if (e.action === "update") {
                            if (messages) {
                                messages.items = messages.items.map((msg) => {
                                    if (msg.id === e.record.id) {
                                        msg.content = e.record.content
                                        msg.updated = e.record.updated
                                    }
                                    if (
                                        msg.expand?.repliedTo?.id
                                        === e.record.id
                                    ) {
                                        msg.expand.repliedTo.content =
                                            e.record.content
                                        msg.expand.repliedTo.updated =
                                            e.record.updated
                                    }
                                    return msg
                                })
                            }
                        } else if (e.action === "create") {
                            const userRecord = await pb._.collection(
                                "users",
                            ).getOne(e.record.user)
                            let repliedToRecord:
                                | (MessagesResponse & {
                                      expand: { user: UsersResponse }
                                  })
                                | undefined
                            if (e.record.repliedTo) {
                                repliedToRecord = await pb._.collection(
                                    "messages",
                                ).getOne(e.record.repliedTo, {
                                    expand: "user",
                                })
                            }

                            if (messages) {
                                messages.items = [
                                    {
                                        ...e.record,
                                        expand: {
                                            user: userRecord,
                                            repliedTo: repliedToRecord,
                                        },
                                    },
                                    ...messages.items,
                                ]
                            }

                            if (e.record.user !== data.loggedInUser.id) {
                                unreadMessagesLength += 1
                            }
                        } else if (e.action === "delete") {
                            if (messages) {
                                messages.items = messages.items.filter(
                                    (m) => m.id !== e.record.id,
                                )
                            }
                            if (e.record.user !== data.loggedInUser.id) {
                                unreadMessagesLength -= 1
                            }
                        }
                    },
                    { requestKey: "messages-subscribe" },
                ),
                pb._.collection("events").subscribe(
                    "*",
                    async (e) => {
                        if (e.action === "create") {
                            const userRecord: UsersResponse & {
                                expand: { retainedTiers: TiersResponse[] }
                            } = await pb._.collection("users").getOne(
                                e.record.user,
                                {
                                    expand: "retainedTiers",
                                    $autoCancel: false,
                                },
                            )
                            let inviterRecord:
                                | (UsersResponse & {
                                      expand: { retainedTiers: TiersResponse[] }
                                  })
                                | undefined
                            if (e.record.inviter)
                                inviterRecord = await pb._.collection(
                                    "users",
                                ).getOne(e.record.inviter, {
                                    expand: "retainedTiers",
                                    $autoCancel: false,
                                })
                            const newEvent = {
                                ...e.record,
                                expand: {
                                    user: userRecord,
                                    inviter: inviterRecord,
                                },
                            }
                            if (events) {
                                events.items = [newEvent, ...events.items]
                            }
                            unseenEventsLength += 1

                            if (
                                newEvent.expand?.inviter?.id
                                === data.loggedInUser.id
                            ) {
                                data.loggedInUser.invitedUsers = [
                                    ...data.loggedInUser.invitedUsers,
                                    newEvent.expand.user.id,
                                ]
                            }
                        } else if (e.action === "delete") {
                            if (events) {
                                events.items = events.items.filter(
                                    (m) => m.id !== e.record.id,
                                )
                            }
                            unseenEventsLength -= 1
                        }
                    },
                    { requestKey: "events-subscribe" },
                ),
            ])
        } catch (e) {
            if (e instanceof ClientResponseError) {
                pbHandleClientResponseError(e)
            }
            throw e
        }
    })

    onDestroy(async () => {
        await Promise.all([
            pb._.collection("messages").unsubscribe(),
            pb._.collection("events").unsubscribe(),
        ])
    })
</script>

<Header
    loggedInUser={data.loggedInUser}
    tiers={data.tiers}
    {events}
    {unseenEventsLength}
    bind:messages
    {unreadMessagesLength}
/>

<AnimatePageNavigation
    class="min-h-dvh-minus-header container grid content-start items-start pt-12 pb-24"
>
    {@render children()}
</AnimatePageNavigation>
