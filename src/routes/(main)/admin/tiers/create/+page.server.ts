import { error, fail, redirect } from "@sveltejs/kit"
import { valibot } from "sveltekit-superforms/adapters"
import { superValidate } from "sveltekit-superforms/server"
import { TierSchema } from "#/schemas/tiers.ts"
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

    const form = await superValidate(valibot(TierSchema))

    try {
        const videos = await locals.pb.collection("videos").getFullList()
        return { form, videos }
    } catch (e) {
        if (e instanceof ClientResponseError) {
            pbHandleClientResponseError(e)
        }
        throw e
    }
}

export const actions = {
    default: async ({ locals, request }) => {
        if (!locals.loggedInUser) redirect(303, "/login")
        if (!locals.loggedInUser.isAdmin)
            error(401, "You are not authorized to perform this action!")

        const form = await superValidate(request, valibot(TierSchema))

        if (!form.valid) {
            return fail(400, { form })
        }

        try {
            await locals.pb.collection("tiers").create(form.data)
        } catch (e) {
            return pbHandleFormActionError(e, form)
        }

        redirect(303, "/admin/tiers")
    },
} satisfies Actions
