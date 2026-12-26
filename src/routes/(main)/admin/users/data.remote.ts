import { query } from "$app/server"
import { handlePocketBaseQueryError, requireAdmin } from "#/server/pb.ts"
import { ClientResponseError } from "#/utilities/pb/index.ts"

export const getAdminUsers = query(async () => {
    const locals = requireAdmin()
    try {
        const [users, tiers] = await Promise.all([
            locals.pb.collection("users").getFullList(),
            locals.pb.collection("tiers").getFullList(),
        ])
        return { users, tiers }
    } catch (cause) {
        if (cause instanceof ClientResponseError) {
            handlePocketBaseQueryError(cause)
        }
        throw cause
    }
})
