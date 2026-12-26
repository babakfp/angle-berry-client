import { query } from "$app/server"
import { requireAdmin } from "#/server/pb.ts"

export const ensureLoggedInAdmin = query(() => {
    requireAdmin()
})
