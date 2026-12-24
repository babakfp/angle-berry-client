<script lang="ts">
    import { untrack } from "svelte"
    import toast from "svelte-hot-french-toast"
    import { valibot } from "sveltekit-superforms/adapters"
    import { superForm } from "sveltekit-superforms/client"
    import Checkbox from "#/components/form/Checkbox.svelte"
    import Form from "#/components/form/Form.svelte"
    import Input from "#/components/form/Input.svelte"
    import Select from "#/components/Select.svelte"
    import { UserSchema } from "#/schemas/users.ts"
    import { isUserACreatedBeforeUserB } from "#/utilities/isUserACreatedBeforeUserB.ts"

    let { data, form } = $props()

    const {
        form: formData,
        errors,
        constraints,
        validateForm,
    } = superForm(
        untrack(() => data.form),
        { validators: valibot(UserSchema) },
    )

    if (!$formData.isAdmin)
        $formData.isAdmin = untrack(() => data.targetUser.isAdmin)
    if (!$formData.retainedTiers.length)
        $formData.retainedTiers = untrack(() => data.targetUser.retainedTiers)

    let selectedRetainedTiers = $state(
        untrack(() =>
            data.tiers
                .filter((tier) => $formData.retainedTiers.includes(tier.id))
                .map((tier) => tier.id),
        ),
    )

    $effect(() => {
        $formData.retainedTiers = selectedRetainedTiers
    })
</script>

<svelte:head>
    <title>User : {data.targetUser.username}</title>
</svelte:head>

<div class="mx-auto w-full max-w-sm">
    <Form
        class="mt-4"
        message={form?.message}
        submitButtonText="Update"
        submitButtonClass={(
            data.loggedInUser.id !== data.targetUser.id
            && data.targetUser.isAdmin
            && !isUserACreatedBeforeUserB(data.loggedInUser, data.targetUser)
        ) ?
            "btn-brand pointer-events-none opacity-50"
        :   ""}
        {errors}
        {validateForm}
        onRedirect={() => {
            toast.success("Updated successfully!")
        }}
    >
        <Input
            label="Username"
            value={data.targetUser.username}
            readonly={true}
        />

        <Select
            label="Tiers"
            placeholder="Select tiers"
            items={data.tiers.map((tier) => ({
                value: tier.id,
                label: tier.name,
            }))}
            bind:values={selectedRetainedTiers}
            multiple={true}
            error={$errors?.retainedTiers?.[0]
                ?? form?.pb?.retainedTiers?.message}
            name="retainedTiers"
            readonly={data.loggedInUser.id !== data.targetUser.id
                && data.targetUser.isAdmin
                && !isUserACreatedBeforeUserB(
                    data.loggedInUser,
                    data.targetUser,
                )}
        />

        <Checkbox
            class="justify-self-start"
            bind:checked={$formData.isAdmin}
            name="isAdmin"
            {...$constraints.isAdmin}
            label="Role admin"
            error={$errors?.isAdmin?.[0] ?? form?.pb?.isAdmin?.message}
            readonly={data.loggedInUser.id === data.targetUser.id
                || (data.targetUser.isAdmin
                    && !isUserACreatedBeforeUserB(
                        data.loggedInUser,
                        data.targetUser,
                    ))}
        />
    </Form>
</div>
