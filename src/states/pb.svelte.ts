import PocketBase from "pocketbase"
import { browser } from "$app/env"
import { PUBLIC_PB_URL } from "$app/env/public"
import type { PocketBaseType } from "#/utilities/pb/index.ts"

export const pb = $state<{ _: PocketBaseType }>({
    _: new PocketBase(PUBLIC_PB_URL),
})

if (browser) {
    pb._.authStore.loadFromCookie(document.cookie || "")
    pb._.authStore.onChange(() => {
        document.cookie = pb._.authStore.exportToCookie({ httpOnly: false })
    })
}
