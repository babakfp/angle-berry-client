import type { UsersResponse } from "#/utilities/pb/index.ts"

export const isUserACreatedBeforeUserB = (
    userA: UsersResponse,
    userB: UsersResponse,
) => {
    return new Date(userA.created).getTime() < new Date(userB.created).getTime()
}
