import type { PocketBaseType, UsersResponse } from "#/utilities/pb/index.ts"

declare global {
    namespace App {
        interface Locals {
            pb: PocketBaseType
            loggedInUser?: UsersResponse
            previewTierId?: string
        }
        interface Error {
            type?: "failure"
        }
    }
}

export {}
