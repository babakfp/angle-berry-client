import { error, fail, redirect } from "@sveltejs/kit"
import { valibot } from "sveltekit-superforms/adapters"
import { superValidate, withFiles } from "sveltekit-superforms/server"
import { DeleteVideosSchema, UploadVideosSchema } from "#/schemas/videos.ts"
import {
    ClientResponseError,
    pbHandleClientResponseError,
    pbHandleFormActionError,
} from "#/utilities/pb/index.ts"
import type { Actions, PageServerLoad } from "./$types"

export const load: PageServerLoad = async ({ locals }) => {
    if (!locals.loggedInUser) redirect(303, "/login")
    if (!locals.loggedInUser.isAdmin)
        error(401, "You are not authorized to see this page!")

    const [uploadForm, deleteForm] = await Promise.all([
        superValidate(valibot(UploadVideosSchema)),
        superValidate(valibot(DeleteVideosSchema)),
    ])

    try {
        const videos = await locals.pb.collection("videos").getFullList()

        return { uploadForm, deleteForm, videos }
    } catch (e) {
        if (e instanceof ClientResponseError) {
            pbHandleClientResponseError(e)
        }
        throw e
    }
}

export const actions = {
    upload: async ({ locals, request }) => {
        if (!locals.loggedInUser) redirect(303, "/login")
        if (!locals.loggedInUser.isAdmin)
            error(401, "You are not authorized to perform this action!")

        const uploadForm = await superValidate(
            request,
            valibot(UploadVideosSchema),
        )
        if (!uploadForm.valid) return fail(400, withFiles({ uploadForm }))

        try {
            await Promise.all(
                uploadForm.data.videos.map((file) =>
                    locals.pb
                        .collection("videos")
                        .create({ file }, { requestKey: file.name }),
                ),
            )
        } catch (e) {
            return pbHandleFormActionError(e, { uploadForm })
        }
    },
    delete: async ({ locals, request }) => {
        if (!locals.loggedInUser) redirect(303, "/login")
        if (!locals.loggedInUser.isAdmin)
            error(401, "You are not authorized to perform this action!")

        const deleteForm = await superValidate(
            request,
            valibot(DeleteVideosSchema),
        )

        if (!deleteForm.valid) {
            return fail(400, { deleteForm })
        }

        try {
            await Promise.all(
                deleteForm.data.videos.map((video) => {
                    return locals.pb.collection("videos").delete(video)
                }),
            )
        } catch (e) {
            return pbHandleFormActionError(e, { deleteForm })
        }
    },
} satisfies Actions
