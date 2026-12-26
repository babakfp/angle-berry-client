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
    import { TierSchema } from "#/schemas/tiers.ts"
    import { capitalizeFirstLetter } from "#/utilities/capitalizeFirstLetter.ts"
    import { TIERS_RECORD_VISIBILITY_OPTIONS } from "#/utilities/pb/index.ts"
    import VideoGalleryItem from "../VideoGalleryItem.svelte"
    import { createTier, getTierCreationData } from "./data.remote.ts"

    const data = $derived(await getTierCreationData())
    const selectedVideoIds = $derived(createTier.fields.videos.value() ?? [])
    const selectedVideos = $derived(
        data.videos.filter((video) => selectedVideoIds.includes(video.id)),
    )
    let isGalleryPopupOpen = $state(false)
    const visibilityOptions = Object.values(
        TIERS_RECORD_VISIBILITY_OPTIONS,
    ).map((value) => ({ value, label: capitalizeFirstLetter(value) }))

    let isCreating = $state(false)
    const messages = $derived.by(() => {
        const allIssues = createTier.fields.allIssues()
        return allIssues?.filter((issue) => !issue.path.length)
    })
</script>

<svelte:head>
    <title>Tier / Create</title>
</svelte:head>

<div class="mx-auto w-full max-w-sm">
    <SimpleForm
        class={[
            "grid gap-4",
            { "pointer-events-none cursor-not-allowed": isCreating },
        ]}
        {...createTier.preflight(TierSchema).enhance(async (form) => {
            isCreating = true
            try {
                if (await form.submit()) {
                    toast.success("Created successfully!")
                } else {
                    toast.error("Something went wrong!")
                }
            } catch {
                toast.error("Oh no! Something went wrong!")
            }
            isCreating = false
        })}
    >
        <Input
            {...createTier.fields.name.as("text", "")}
            type="text"
            label="Name"
            error={createTier.fields.name.issues()?.[0]?.message}
        />
        <Input
            {...createTier.fields.price.as("number", 0)}
            type="number"
            label="Price"
            error={createTier.fields.price.issues()?.[0]?.message}
        />
        <Input
            {...createTier.fields.invites.as("number", 0)}
            type="number"
            label="Invites"
            error={createTier.fields.invites.issues()?.[0]?.message}
        />
        <Select
            {...createTier.fields.visibility.as(
                "select",
                TIERS_RECORD_VISIBILITY_OPTIONS.public,
            )}
            label="Visibility"
            placeholder="Select visibility"
            items={visibilityOptions}
            error={createTier.fields.visibility.issues()?.[0]?.message}
        />
        <ul class="grid gap-4 rounded bg-gray-700 p-2">
            {#each selectedVideos as video (video.id)}
                <li transition:fade>
                    <VideoGalleryItem
                        {...createTier.fields.videos.as(
                            "checkbox",
                            video.id,
                            selectedVideoIds.includes(video.id),
                        )}
                        src="{PUBLIC_PB_URL}/api/files/{video.collectionName}/{video.id}/{video.file}"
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
        <FormSubmitButton isLoading={isCreating}>
            {isCreating ? "Creating" : "Create"}
        </FormSubmitButton>
        <IssuesList issues={messages} />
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
                    {...createTier.fields.videos.as(
                        "checkbox",
                        video.id,
                        selectedVideoIds.includes(video.id),
                    )}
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
