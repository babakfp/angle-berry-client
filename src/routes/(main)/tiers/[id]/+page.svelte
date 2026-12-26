<script lang="ts">
    import { PUBLIC_PB_URL } from "$app/env/public"
    import * as TiersTable from "#/components/TiersTable/index.ts"
    import Video from "#/components/Video.svelte"
    import { getTierPageData } from "./data.remote.ts"

    let { params } = $props()
    const data = $derived(await getTierPageData(params.id))
</script>

<svelte:head>
    <title>Tier : {data?.tier.name}</title>
</svelte:head>

<h1 class="text-4xl font-bold text-gray-50">{data?.tier.name}</h1>

<!-- I don't need "tiers" here becaus we only use currentTier -->
<TiersTable.Root class="mt-8">
    <TiersTable.Row
        loggedInUser={data.loggedInUser}
        tier={data.tier}
        isCurrent={true}
    />
</TiersTable.Root>

{#if !data.isTierAccessed}
    <p class="mt-8">
        You don't have access to this tier. You can invite {data?.tier.invites} users
        to get the access. You currently have {data.loggedInUser.invitedUsers
            .length} invites.
        <a class="link" href="/how-to-invite">Learn how to invite</a>
        . When you had enough invites, please refresh the page and it will unlock
        automatically.
    </p>
{:else if data.tier.expand?.videos.length}
    <ul class="mt-8 grid gap-8">
        {#each data.tier.expand?.videos as video}
            <li>
                <Video
                    src="{PUBLIC_PB_URL}/api/files/{video.collectionName}/{video.id}/{video.file}"
                />
            </li>
        {/each}
    </ul>
{:else}
    <p class="mt-8">
        No videos found. This may be because the admins are updating this page,
        so stay tuned for the update!
    </p>
{/if}
