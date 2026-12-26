import { redirect } from "@sveltejs/kit"
import { form, getRequestEvent } from "$app/server"
import { RegisterSchema } from "#/schemas/auth.ts"
import {
    getLocals,
    handlePocketBaseFormError,
    handlePocketBaseQueryError,
} from "#/server/pb.ts"
import {
    ClientResponseError,
    type UsersResponse,
} from "#/utilities/pb/index.ts"

export const register = form(RegisterSchema, async (data) => {
    const locals = getLocals()
    if (locals.loggedInUser) redirect(303, "/")

    const inviterId =
        data.inviterId
        || getRequestEvent().url.searchParams.get("id")
        || undefined
    let inviter: UsersResponse | undefined

    if (inviterId) {
        try {
            inviter = await locals.pb.collection("users").getOne(inviterId)
        } catch (cause) {
            if (cause instanceof ClientResponseError && cause.status === 404) {
                inviter = undefined
            } else {
                handlePocketBaseQueryError(cause)
            }
        }
    }

    try {
        const newUser = await locals.pb.collection("users").create({
            username: data.username,
            password: data._password,
            passwordConfirm: data._password,
            retainedTiers: locals.previewTierId ? [locals.previewTierId] : [],
            invitedBy: inviter?.id,
        })

        if (inviter) {
            await locals.pb.collection("users").update(inviter.id, {
                "+invitedUsers": [newUser.id],
            })
        }

        await locals.pb.collection("events").create({
            user: newUser.id,
            inviter: inviter?.id,
            inviterInvites: inviter ? inviter.invitedUsers.length + 1 : 0,
        })

        await locals.pb
            .collection("users")
            .authWithPassword(data.username, data._password)
    } catch (cause) {
        handlePocketBaseFormError(cause)
    }

    if (locals.previewTierId) {
        redirect(303, `/tiers/${locals.previewTierId}`)
    }
    redirect(303, "")
})
