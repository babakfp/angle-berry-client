<script lang="ts">
    import toast from "svelte-hot-french-toast"
    import { fade } from "svelte/transition"
    import { PUBLIC_PB_URL } from "$app/env/public"
    import Dialog from "#/components/Dialog.svelte"
    import FormSubmitButton from "#/components/form/FormSubmitButton.svelte"
    import Input from "#/components/form/Input.svelte"
    import IssuesList from "#/components/form/IssuesList.svelte"
    import SimpleForm from "#/components/form/SimpleForm.svelte"
    import Select from "#/components/Select.svelte"
    import {
        DeleteSingleTierSchema,
        UpdateTierSchema,
    } from "#/schemas/tiers.ts"
    import { capitalizeFirstLetter } from "#/utilities/capitalizeFirstLetter.ts"
    import { TIERS_RECORD_VISIBILITY_OPTIONS } from "#/utilities/pb/index.ts"
    import VideoGalleryItem from "../VideoGalleryItem.svelte"
    import { deleteTier, getTierEditData, updateTier } from "./data.remote.ts"

    let { params } = $props()
    const data = $derived(await getTierEditData(params.id))

    const selectedVideos = $derived(
        data.videos.filter((video) => data.tier.videos.includes(video.id)),
    )
    const visibilityOptions = Object.values(
        TIERS_RECORD_VISIBILITY_OPTIONS,
    ).map((value) => ({ value, label: capitalizeFirstLetter(value) }))

    let isGalleryPopupOpen = $state(false)
    let isUpdating = $state(false)
    let isDeleting = $state(false)
    const updateMessages = $derived.by(() => {
        const allIssues = updateTier.fields.allIssues()
        return allIssues?.filter((issue) => !issue.path.length)
    })
    const deleteMessages = $derived.by(() => {
        const allIssues = deleteTier.fields.allIssues()
        return allIssues?.filter((issue) => !issue.path.length)
    })
</script>

<svelte:head>
    <title>Tier : {data.tier.name}</title>
</svelte:head>

<div class="mx-auto w-full max-w-sm">
    <SimpleForm
        class={[
            "grid gap-4",
            { "pointer-events-none cursor-not-allowed": isUpdating },
        ]}
        {...updateTier.preflight(UpdateTierSchema).enhance(async (form) => {
            isUpdating = true
            try {
                if (await form.submit()) {
                    toast.success("Updated successfully!")
                } else {
                    toast.error("Something went wrong!")
                }
            } catch {
                toast.error("Oh no! Something went wrong!")
            }
            isUpdating = false
        })}
    >
        <input {...updateTier.fields.tierId.as("hidden", data.tier.id)} />
        <Input
            {...updateTier.fields.name.as("text", data.tier.name)}
            type="text"
            label="Name"
            placeholder={data.tier.name}
            error={updateTier.fields.name.issues()?.[0]?.message}
        />
        <Input
            {...updateTier.fields.price.as("number", data.tier.price)}
            type="number"
            label="Price"
            placeholder={`${data.tier.price}`}
            error={updateTier.fields.price.issues()?.[0]?.message}
        />
        <Input
            {...updateTier.fields.invites.as("number", data.tier.invites)}
            type="number"
            label="Invites"
            placeholder={`${data.tier.invites}`}
            error={updateTier.fields.invites.issues()?.[0]?.message}
        />
        <Select
            {...updateTier.fields.visibility.as("select", data.tier.visibility)}
            label="Visibility"
            placeholder="Select visibility"
            items={visibilityOptions}
            error={updateTier.fields.visibility.issues()?.[0]?.message}
        />
        <ul class="grid gap-4 rounded bg-gray-700 p-2">
            {#each selectedVideos as video (video.id)}
                <li transition:fade>
                    <VideoGalleryItem
                        {...updateTier.fields.videos.as(
                            "checkbox",
                            video.id,
                            data.tier.videos.includes(video.id),
                        )}
                        src="{PUBLIC_PB_URL}/api/files/{video.collectionName}/{video.id}/{video.file}"
                        checked={data.tier.videos.includes(video.id)}
                        bind:group={data.tier.videos}
                        value={video.id}
                    />
                </li>
            {/each}
            <button
                type="button"
                class="btn btn-gray sticky bottom-2"
                onclick={() => (isGalleryPopupOpen = true)}
            >
                Videos gallery
            </button>
        </ul>
        <FormSubmitButton isLoading={isUpdating}>
            {isUpdating ? "Updating" : "Update"}
        </FormSubmitButton>
        <IssuesList issues={updateMessages} />
    </SimpleForm>

    <hr class="my-4 border-gray-700" />

    <SimpleForm
        class={[
            "grid gap-4",
            { "pointer-events-none cursor-not-allowed": isDeleting },
        ]}
        {...deleteTier
            .preflight(DeleteSingleTierSchema)
            .enhance(async (form) => {
                isDeleting = true
                try {
                    if (await form.submit()) {
                        toast.success("Deleted successfully!")
                    } else {
                        toast.error("Something went wrong!")
                    }
                } catch {
                    toast.error("Oh no! Something went wrong!")
                }
                isDeleting = false
            })}
    >
        <input {...deleteTier.fields.tierId.as("hidden", data.tier.id)} />
        <FormSubmitButton class="btn-danger" isLoading={isDeleting}>
            {isDeleting ? "Deleting" : "Delete"}
        </FormSubmitButton>
        <IssuesList issues={deleteMessages} />
    </SimpleForm>
</div>

<Dialog
    title="Videos gallery"
    open={isGalleryPopupOpen}
    onOpenChange={(open) => (isGalleryPopupOpen = open)}
    fullSize
>
    <ul class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.videos as video (video.id)}
            <li>
                <VideoGalleryItem
                    src="{PUBLIC_PB_URL}/api/files/{video.collectionName}/{video.id}/{video.file}"
                    checked={data.tier.videos.includes(video.id)}
                    bind:group={data.tier.videos}
                    value={video.id}
                />
            </li>
        {/each}
    </ul>
    {#snippet actions()}
        <button
            type="button"
            class="btn btn-gray"
            onclick={() => (isGalleryPopupOpen = false)}
        >
            Close
        </button>
    {/snippet}
</Dialog>
