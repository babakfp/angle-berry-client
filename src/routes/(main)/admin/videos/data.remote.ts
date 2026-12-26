import { redirect } from "@sveltejs/kit"
import { form, query } from "$app/server"
import { DeleteVideosSchema, UploadVideosSchema } from "#/schemas/videos.ts"
import {
    handlePocketBaseFormError,
    handlePocketBaseQueryError,
    requireAdmin,
} from "#/server/pb.ts"
import { ClientResponseError } from "#/utilities/pb/index.ts"

export const getVideos = query(async () => {
    const locals = requireAdmin()
    try {
        const videos = await locals.pb.collection("videos").getFullList()
        return { videos }
    } catch (cause) {
        if (cause instanceof ClientResponseError) {
            handlePocketBaseQueryError(cause)
        }
        throw cause
    }
})

export const uploadVideos = form(UploadVideosSchema, async (data) => {
    const locals = requireAdmin()
    try {
        await Promise.all(
            data.videos.map((file) =>
                locals.pb
                    .collection("videos")
                    .create({ file }, { requestKey: file.name }),
            ),
        )
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }
    redirect(303, "/admin/videos")
})

export const deleteVideos = form(DeleteVideosSchema, async (data) => {
    const locals = requireAdmin()
    try {
        await Promise.all(
            data.videos.map((video) =>
                locals.pb.collection("videos").delete(video),
            ),
        )
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }
    redirect(303, "/admin/videos")
})
