import { redirect } from "@sveltejs/kit"
import { form, query } from "$app/server"
import { TierSchema } from "#/schemas/tiers.ts"
import {
    handlePocketBaseFormError,
    handlePocketBaseQueryError,
    requireAdmin,
} from "#/server/pb.ts"
import { ClientResponseError } from "#/utilities/pb/index.ts"

export const getTierCreationData = query(async () => {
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

export const createTier = form(TierSchema, async (data) => {
    const locals = requireAdmin()
    try {
        await locals.pb.collection("tiers").create(data)
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }
    redirect(303, "/admin/tiers")
})
