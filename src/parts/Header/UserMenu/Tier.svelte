<script lang="ts">
    import type { TiersResponse, UsersResponse } from "#/utilities/pb/index.ts"

    let {
        loggedInUser,
        tier,
    }: {
        loggedInUser: UsersResponse
        tier: TiersResponse
    } = $props()
</script>

<li class="group/li relative">
    <a
        class="group outline-inset flex justify-between gap-4 px-4 py-2 duration-150 group-first/li:pt-4 group-last/li:pb-4 hover:text-gray-50"
        href="/tiers/{tier.id}"
    >
        <span class="underline">
            {tier.name}
        </span>
        <div>
            {#if loggedInUser.retainedTiers.includes(tier.id) || loggedInUser.invitedUsers.length >= tier.invites}
                <span>Watch now</span>
            {:else}
                <span class="group-hover:hidden">Locked</span>
                <span class="hidden group-hover:inline-block">Unlock?</span>
            {/if}
        </div>
    </a>
</li>
