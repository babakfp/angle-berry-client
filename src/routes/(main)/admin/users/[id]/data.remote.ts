import { invalid, redirect } from "@sveltejs/kit"
import * as v from "valibot"
import { form, query } from "$app/server"
import { UpdateUserSchema } from "#/schemas/users.ts"
import {
    handlePocketBaseFormError,
    handlePocketBaseQueryError,
    requireAdmin,
} from "#/server/pb.ts"
import { isUserACreatedBeforeUserB } from "#/utilities/isUserACreatedBeforeUserB.ts"
import { ClientResponseError } from "#/utilities/pb/index.ts"

export const getAdminUser = query(
    v.pipe(v.string(), v.nonEmpty()),
    async (id) => {
        const locals = requireAdmin()
        try {
            const [targetUser, tiers] = await Promise.all([
                locals.pb.collection("users").getOne(id),
                locals.pb.collection("tiers").getFullList(),
            ])
            return { loggedInUser: locals.loggedInUser, targetUser, tiers }
        } catch (cause) {
            if (cause instanceof ClientResponseError) {
                handlePocketBaseQueryError(cause)
            }
            throw cause
        }
    },
)

export const updateUser = form(UpdateUserSchema, async (data, issue) => {
    const locals = requireAdmin()
    const { userId, ...user } = data
    let targetUser
    try {
        targetUser = await locals.pb.collection("users").getOne(userId)
    } catch (cause) {
        if (cause instanceof ClientResponseError) {
            handlePocketBaseFormError(cause)
        }
        throw cause
    }

    if (
        locals.loggedInUser.id !== targetUser.id
        && targetUser.isAdmin
        && !isUserACreatedBeforeUserB(locals.loggedInUser, targetUser)
    ) {
        invalid(issue("You cannot modify the data of a super admin account."))
    }

    if (
        user.isAdmin !== targetUser.isAdmin
        && locals.loggedInUser.id === targetUser.id
    ) {
        invalid(issue.isAdmin("You cannot modify your own admin role."))
    }

    try {
        await locals.pb.collection("users").update(userId, user)
    } catch (cause) {
        if (cause instanceof ClientResponseError) {
            handlePocketBaseFormError(cause)
        }
        throw cause
    }
    redirect(303, "/admin/users")
})
