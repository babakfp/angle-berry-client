<script lang="ts">
    import { ensureLoggedInAdmin } from "./data.remote.ts"

    const authorization = $derived(await ensureLoggedInAdmin())

    const collections = [
        { name: "Tiers", slug: "tiers" },
        { name: "Users", slug: "users" },
        { name: "Videos", slug: "videos" },
    ]
</script>

<svelte:head>
    <title>Dashboard</title>
</svelte:head>

<ul class="mx-auto grid w-full max-w-sm gap-2">
    {#each collections as item}
        <li>
            <a
                class="link btn btn-gray-light-outline w-full"
                href="/admin/{item.slug}"
            >
                {item.name}
            </a>
        </li>
    {/each}
</ul>
