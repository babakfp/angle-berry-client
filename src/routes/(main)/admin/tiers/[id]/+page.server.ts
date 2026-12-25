import { error, fail, redirect } from "@sveltejs/kit"
import { valibot } from "sveltekit-superforms/adapters"
import { superValidate } from "sveltekit-superforms/server"
import { DeleteSingleTierSchema, TierSchema } from "#/schemas/tiers.ts"
import {
    ClientResponseError,
    pbHandleClientResponseError,
    pbHandleFormActionError,
} from "#/utilities/pb/index.ts"
import type { Actions, PageServerLoad } from "./$types"

export const load: PageServerLoad = async ({ locals, params }) => {
    if (!locals.loggedInUser) redirect(303, "/login")
    if (!locals.loggedInUser.isAdmin)
        error(401, "You are not authorized to see this page!")

    const [formUpdate, formDelete] = await Promise.all([
        superValidate(valibot(TierSchema)),
        superValidate(valibot(DeleteSingleTierSchema)),
    ])

    try {
        const [tier, videos] = await Promise.all([
            locals.pb.collection("tiers").getOne(params.id),
            locals.pb.collection("videos").getFullList(),
        ])

        return { formUpdate, formDelete, tier, videos }
    } catch (e) {
        if (e instanceof ClientResponseError) {
            pbHandleClientResponseError(e)
        }
        throw e
    }
}

export const actions = {
    update: async ({ locals, request, params }) => {
        if (!locals.loggedInUser) redirect(303, "/login")
        if (!locals.loggedInUser.isAdmin)
            error(401, "You are not authorized to perform this action!")

        const formUpdate = await superValidate(request, valibot(TierSchema))
        if (!formUpdate.valid) return fail(400, { formUpdate })

        try {
            await locals.pb
                .collection("tiers")
                .update(params.id, formUpdate.data)
        } catch (e) {
            return pbHandleFormActionError(e, { formUpdate })
        }

        redirect(303, "/admin/tiers")
    },
    delete: async ({ locals, request }) => {
        if (!locals.loggedInUser) redirect(303, "/login")
        if (!locals.loggedInUser.isAdmin)
            error(401, "You are not authorized to perform this action!")

        const formDelete = await superValidate(
            request,
            valibot(DeleteSingleTierSchema),
        )

        if (!formDelete.valid) {
            return fail(400, { formDelete })
        }

        try {
            await locals.pb.collection("tiers").delete(formDelete.data.tierId)
        } catch (e) {
            return pbHandleFormActionError(e, { formDelete })
        }

        redirect(303, "/admin/tiers")
    },
} satisfies Actions
