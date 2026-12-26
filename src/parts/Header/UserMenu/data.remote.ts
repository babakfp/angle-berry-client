import { redirect } from "@sveltejs/kit"
import { form } from "$app/server"
import { getLocals } from "#/server/pb.ts"

export const logout = form(async () => {
    const locals = getLocals()
    if (locals.loggedInUser) {
        locals.pb.authStore.clear()
        locals.loggedInUser = undefined
    }
    redirect(303, "/login")
})

const auth = {
    user: {
        username: "user",
        password: "useruser",
    },
    admin: {
        username: "admin",
        password: "adminadmin",
    },
}

export const loginAs = form(async () => {
    const locals = getLocals()
    if (!locals.loggedInUser) redirect(303, "/login")

    const isAdmin = locals.loggedInUser.isAdmin
    locals.pb.authStore.clear()
    locals.loggedInUser = undefined

    const credentials = isAdmin ? auth.user : auth.admin
    await locals.pb
        .collection("users")
        .authWithPassword(credentials.username, credentials.password)

    redirect(303, "/")
})
