import { redirect } from "@sveltejs/kit"
import { form, query } from "$app/server"
import { DeleteMultipleTiersSchema } from "#/schemas/tiers.ts"
import {
    handlePocketBaseFormError,
    handlePocketBaseQueryError,
    requireAdmin,
} from "#/server/pb.ts"
import { ClientResponseError } from "#/utilities/pb/index.ts"

export const getAdminTiers = query(async () => {
    const locals = requireAdmin()
    try {
        const [tiers, users] = await Promise.all([
            locals.pb.collection("tiers").getFullList({
                requestKey: "tiers-get-full-list",
            }),
            locals.pb.collection("users").getFullList(),
        ])
        return { tiers, users }
    } catch (cause) {
        if (cause instanceof ClientResponseError) {
            handlePocketBaseQueryError(cause)
        }
        throw cause
    }
})

export const deleteTiers = form(DeleteMultipleTiersSchema, async (data) => {
    const locals = requireAdmin()
    try {
        await Promise.all(
            data.tierIds.map((id) => locals.pb.collection("tiers").delete(id)),
        )
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }
    redirect(303, "/admin/tiers")
})
