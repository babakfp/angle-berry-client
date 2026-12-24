import { fail, redirect } from "@sveltejs/kit"
import { valibot } from "sveltekit-superforms/adapters"
import { superValidate } from "sveltekit-superforms/server"
import { LoginSchema } from "#/schemas/auth.ts"
import { pbHandleFormActionError } from "#/utilities/pb/helpers.ts"
import type { Actions, PageServerLoad } from "./$types"

export const load: PageServerLoad = async ({ locals }) => {
    if (locals.loggedInUser) {
        redirect(303, "/")
    }

    return {
        form: await superValidate(valibot(LoginSchema)),
    }
}

export const actions = {
    default: async ({ locals, request }) => {
        if (locals.loggedInUser) {
            redirect(303, "/")
        }

        const form = await superValidate(request, valibot(LoginSchema))

        if (!form.valid) {
            return fail(400, { form })
        }

        try {
            await locals.pb
                .collection("users")
                .authWithPassword(form.data.username, form.data.password)
        } catch (e) {
            return pbHandleFormActionError(e, form)
        }

        if (locals.previewTierId) {
            redirect(303, `/tiers/${locals.previewTierId}`)
        }

        redirect(303, "/")
    },
} satisfies Actions
