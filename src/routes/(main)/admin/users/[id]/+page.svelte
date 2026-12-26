<script lang="ts">
    import toast from "svelte-hot-french-toast"
    import Checkbox from "#/components/form/Checkbox.svelte"
    import FormSubmitButton from "#/components/form/FormSubmitButton.svelte"
    import Input from "#/components/form/Input.svelte"
    import IssuesList from "#/components/form/IssuesList.svelte"
    import SimpleForm from "#/components/form/SimpleForm.svelte"
    import Select from "#/components/Select.svelte"
    import { UpdateUserSchema } from "#/schemas/users.ts"
    import { isUserACreatedBeforeUserB } from "#/utilities/isUserACreatedBeforeUserB.ts"
    import { getAdminUser, updateUser } from "./data.remote.ts"

    let { params } = $props()
    const data = $derived(await getAdminUser(params.id))

    const cannotEditAdmin = $derived(
        data.loggedInUser.id !== data.targetUser.id
            && data.targetUser.isAdmin
            && !isUserACreatedBeforeUserB(data.loggedInUser, data.targetUser),
    )

    let isUpdating = $state(false)
    const messages = $derived.by(() => {
        const allIssues = updateUser.fields.allIssues()
        return allIssues?.filter((issue) => !issue.path.length)
    })
</script>

<svelte:head>
    <title>User : {data.targetUser.username}</title>
</svelte:head>

<div class="mx-auto w-full max-w-sm">
    <SimpleForm
        class={[
            "mt-4 grid gap-4",
            { "pointer-events-none cursor-not-allowed": isUpdating },
        ]}
        {...updateUser.preflight(UpdateUserSchema).enhance(async (form) => {
            isUpdating = true
            try {
                if (await form.submit()) {
                    toast.success("Updated successfully!")
                } else {
                    toast.error("Something went wrong!")
                }
            } catch {
                toast.error("Oh no! Something went wrong!")
            }
            isUpdating = false
        })}
    >
        <input {...updateUser.fields.userId.as("hidden", data.targetUser.id)} />
        <Input
            label="Username"
            value={data.targetUser.username}
            readonly={true}
        />

        <Select
            {...updateUser.fields.retainedTiers.as(
                "select multiple",
                data.targetUser.retainedTiers,
            )}
            label="Tiers"
            placeholder="Select tiers"
            items={data.tiers.map((tier) => ({
                value: tier.id,
                label: tier.name,
            }))}
            multiple={true}
            error={updateUser.fields.retainedTiers.issues()?.[0]?.message}
            readonly={cannotEditAdmin}
        />

        <Checkbox
            {...updateUser.fields.isAdmin.as("checkbox")}
            class="justify-self-start"
            label="Role admin"
            error={updateUser.fields.isAdmin.issues()?.[0]?.message}
            readonly={data.loggedInUser.id === data.targetUser.id
                || (data.targetUser.isAdmin && cannotEditAdmin)}
        />
        <FormSubmitButton disabled={cannotEditAdmin} isLoading={isUpdating}>
            {isUpdating ? "Updating" : "Update"}
        </FormSubmitButton>
        <IssuesList issues={messages} />
    </SimpleForm>
</div>
