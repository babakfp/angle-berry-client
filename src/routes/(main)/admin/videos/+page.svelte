<script lang="ts">
    import toast from "svelte-hot-french-toast"
    import { PUBLIC_PB_URL } from "$app/env/public"
    import DropZone from "#/components/form/DropZone.svelte"
    import FormSubmitButton from "#/components/form/FormSubmitButton.svelte"
    import IssuesList from "#/components/form/IssuesList.svelte"
    import SimpleForm from "#/components/form/SimpleForm.svelte"
    import FloatingActions from "#/components/table/FloatingActions.svelte"
    import {
        ALLOWED_VIDEO_FORMATS,
        DeleteVideosSchema,
        UploadVideosSchema,
    } from "#/schemas/videos.ts"
    import VideoGalleryItem from "../tiers/VideoGalleryItem.svelte"
    import { deleteVideos, getVideos, uploadVideos } from "./data.remote.ts"

    const data = $derived(await getVideos())
    let selectedVideoIds: string[] = $state([])
    let isUploading = $state(false)
    const uploadMessages = $derived.by(() => {
        const allIssues = uploadVideos.fields.allIssues()
        return allIssues?.filter((issue) => !issue.path.length)
    })
</script>

<svelte:head>
    <title>Videos</title>
</svelte:head>

<SimpleForm
    class={[
        "mb-8 grid gap-4",
        { "pointer-events-none cursor-not-allowed": isUploading },
    ]}
    {...uploadVideos.preflight(UploadVideosSchema).enhance(async (form) => {
        isUploading = true
        try {
            if (await form.submit()) {
                uploadVideos.fields.videos.set([])
                toast.success("Uploaded successfully!")
            } else {
                toast.error("Something went wrong!")
            }
        } catch {
            toast.error("Oh no! Something went wrong!")
        }
        isUploading = false
    })}
>
    <DropZone
        {...uploadVideos.fields.videos.as("file multiple")}
        accept={ALLOWED_VIDEO_FORMATS.map((format) => `.${format}`).join(",")}
        error={uploadVideos.fields.videos.issues()?.[0]?.message}
    />
    <FormSubmitButton isLoading={isUploading}>
        {isUploading ? "Uploading" : "Upload"}
    </FormSubmitButton>
    <IssuesList issues={uploadMessages} />
</SimpleForm>

<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {#each data.videos as video}
        <li>
            <VideoGalleryItem
                src="{PUBLIC_PB_URL}/api/files/{video.collectionName}/{video.id}/{video.file}"
                checked={selectedVideoIds.includes(video.id)}
                bind:group={selectedVideoIds}
                value={video.id}
            />
        </li>
    {/each}
</ul>

<IssuesList class="mt-4" issues={deleteVideos.fields.allIssues()} />

<SimpleForm
    {...deleteVideos.preflight(DeleteVideosSchema).enhance(async (form) => {
        try {
            if (await form.submit()) {
                form.element.reset()

                selectedVideoIds = []
                toast.success("Deleted successfully!")
            } else {
                toast.error("Something went wrong!")
            }
        } catch {
            toast.error("Oh no! Something went wrong!")
        }
    })}
>
    <FloatingActions
        selectionCount={selectedVideoIds.length}
        onClearSelection={() => (selectedVideoIds = [])}
    />
    {#each selectedVideoIds as id}
        <input
            {...deleteVideos.fields.videos.as("checkbox", id, true)}
            class="hidden"
        />
    {/each}
</SimpleForm>
