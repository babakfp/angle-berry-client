<script lang="ts">
    import toast from "svelte-hot-french-toast"
    import { page } from "$app/state"
    import Input from "#/components/form/Input.svelte"
    import { getMainLayoutData } from "../data.remote.ts"

    const data = $derived(await getMainLayoutData())

    const copyInviteLink = async () => {
        await navigator.clipboard.writeText(
            `${page.url.origin}/register?id=${data.loggedInUser.id}`,
        )
        toast.success("Your invite link is copied to Clipboard.")
    }
</script>

<svelte:head>
    <title>How to invite</title>
</svelte:head>

<h1 class="text-4xl font-bold text-gray-50">How to invite</h1>

<div class="mt-8 space-y-4">
    <Input
        name="userInviteLink"
        label="Your invite link"
        value="{page.url.origin}/register?id={data.loggedInUser.id}"
        readonly
    >
        {#snippet buttons()}
            <button
                type="button"
                class="btn btn-gray-light text-2xs h-7"
                onclick={copyInviteLink}
            >
                Copy
            </button>
        {/snippet}
    </Input>
    <p>
        You can share your invite link with your friends or on social media
        platforms. When someone registers on our website with your invite link,
        you will get a point added to your invites.
    </p>
</div>
