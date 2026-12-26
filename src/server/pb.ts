import { error, invalid, redirect } from "@sveltejs/kit"
import { getRequestEvent } from "$app/server"
import {
    ClientResponseError,
    pbHandleClientResponseError,
    type UsersResponse,
} from "#/utilities/pb/index.ts"

export const getLocals = () => getRequestEvent().locals

type AuthenticatedLocals = App.Locals & { loggedInUser: UsersResponse }

export const requireUser = (): AuthenticatedLocals => {
    const locals = getLocals()
    const loggedInUser = locals.loggedInUser
    if (!loggedInUser) redirect(303, "/login")
    return { ...locals, loggedInUser }
}

export const requireAdmin = (): AuthenticatedLocals => {
    const locals = requireUser()
    if (!locals.loggedInUser.isAdmin) {
        error(401, "You are not authorized to see this page!")
    }
    return locals
}

export const handlePocketBaseQueryError = (cause: unknown): never => {
    if (cause instanceof ClientResponseError) {
        pbHandleClientResponseError(cause)
    }
    throw cause
}

export const handlePocketBaseFormError = (cause: unknown): never => {
    if (cause instanceof ClientResponseError) {
        if (cause.status === 0) {
            invalid("Database communication failure!")
        }
        const fieldErrors = Object.entries(cause.response.data)
            .flatMap(([field, detail]) => {
                if (
                    typeof detail === "object"
                    && detail !== null
                    && "message" in detail
                    && typeof detail.message === "string"
                ) {
                    return [`${field}: ${detail.message}`]
                }
                return []
            })
            .join(" ")
        invalid(
            fieldErrors || cause.response.message || "Database request failed.",
        )
    }
    throw cause
}
