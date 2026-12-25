<script lang="ts">
    import { untrack } from "svelte"
    import toast from "svelte-hot-french-toast"
    import { valibot } from "sveltekit-superforms/adapters"
    import { superForm } from "sveltekit-superforms/client"
    import { PUBLIC_PB_URL } from "$app/env/public"
    import DropZone from "#/components/form/DropZone.svelte"
    import Form from "#/components/form/Form.svelte"
    import FormBase from "#/components/form/FormBase.svelte"
    import FloatingActions from "#/components/table/FloatingActions.svelte"
    import {
        ALLOWED_VIDEO_FORMATS,
        DeleteVideosSchema,
        UploadVideosSchema,
    } from "#/schemas/videos.ts"
    import VideoGalleryItem from "../tiers/VideoGalleryItem.svelte"

    let { data, form } = $props()

    const {
        form: uploadForm,
        errors: uploadFormErrors,
        validateForm: uploadFormValidateForm,
    } = superForm(
        untrack(() => data.uploadForm),
        { validators: valibot(UploadVideosSchema) },
    )

    const { form: deleteForm } = superForm(
        untrack(() => data.deleteForm),
        { validators: valibot(DeleteVideosSchema) },
    )
    let videos = $state<FileList>()

    $effect(() => {
        $uploadForm.videos = videos ? Array.from(videos) : []
    })
</script>

<svelte:head>
    <title>Videos</title>
</svelte:head>

<Form
    class="mb-8"
    message={form?.uploadForm?.message}
    allowUpload={true}
    action="?/upload"
    submitButtonText="Upload"
    errors={uploadFormErrors}
    validateForm={uploadFormValidateForm}
    onSuccess={() => {
        videos = undefined
        toast.success("Uploaded successfully!")
    }}
>
    <DropZone
        bind:files={videos}
        name="videos"
        accept={ALLOWED_VIDEO_FORMATS.map((format) => `.${format}`).join(",")}
        multiple
        error={$uploadFormErrors.videos?._errors?.[0]
            || $uploadFormErrors.videos?.[0]?.[0]
            || $uploadFormErrors.videos?.[1]?.[0]}
    />
</Form>

<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {#each data.videos as video}
        <li>
            <VideoGalleryItem
                src="{PUBLIC_PB_URL}/api/files/{video.collectionName}/{video.id}/{video.file}"
                checked={$deleteForm.videos.includes(video.id)}
                bind:group={$deleteForm.videos}
                value={video.id}
            />
        </li>
    {/each}
</ul>

<FormBase
    action="?/delete"
    onSuccess={() => {
        $deleteForm.videos = []
        toast.success("Deleted successfully!")
    }}
>
    <FloatingActions
        selectionCount={$deleteForm.videos.length}
        onClearSelection={() => ($deleteForm.videos = [])}
    />
    {#each $deleteForm.videos as id}
        <input type="hidden" name="videos" value={id} checked />
    {/each}
</FormBase>
