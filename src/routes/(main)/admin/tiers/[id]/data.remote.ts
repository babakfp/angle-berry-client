import { redirect } from "@sveltejs/kit"
import * as v from "valibot"
import { form, query } from "$app/server"
import { DeleteSingleTierSchema, UpdateTierSchema } from "#/schemas/tiers.ts"
import {
    handlePocketBaseFormError,
    handlePocketBaseQueryError,
    requireAdmin,
} from "#/server/pb.ts"
import { ClientResponseError } from "#/utilities/pb/index.ts"

export const getTierEditData = query(
    v.pipe(v.string(), v.nonEmpty()),
    async (id) => {
        const locals = requireAdmin()
        try {
            const [tier, videos] = await Promise.all([
                locals.pb.collection("tiers").getOne(id),
                locals.pb.collection("videos").getFullList(),
            ])
            return { tier, videos }
        } catch (cause) {
            if (cause instanceof ClientResponseError) {
                handlePocketBaseQueryError(cause)
            }
            throw cause
        }
    },
)

export const updateTier = form(UpdateTierSchema, async (data) => {
    const locals = requireAdmin()
    const { tierId, ...tier } = data
    try {
        await locals.pb.collection("tiers").update(tierId, tier)
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }
    redirect(303, "/admin/tiers")
})

export const deleteTier = form(DeleteSingleTierSchema, async (data) => {
    const locals = requireAdmin()
    try {
        await locals.pb.collection("tiers").delete(data.tierId)
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }
    redirect(303, "/admin/tiers")
})
