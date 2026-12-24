<script lang="ts">
    import { untrack } from "svelte"
    import toast from "svelte-hot-french-toast"
    import { valibot } from "sveltekit-superforms/adapters"
    import { superForm } from "sveltekit-superforms/client"
    import Form from "#/components/form/Form.svelte"
    import PasswordField from "#/components/form/PasswordField.svelte"
    import UsernameField from "#/components/form/UsernameField.svelte"
    import { RegisterSchema } from "#/schemas/auth.ts"
    import Wrapper from "../(lib)/Wrapper.svelte"

    let { data, form } = $props()

    const {
        form: formData,
        capture,
        restore,
        errors,
        constraints,
        validateForm,
    } = superForm(
        untrack(() => data.form),
        { validators: valibot(RegisterSchema) },
    )
    export const snapshot = { capture, restore }
</script>

<svelte:head>
    <title>Register</title>
</svelte:head>

<Wrapper
    title="Register"
    description="Welcome, please enter your details."
    footerText="Already have an account?"
    footerLinkText="Login here"
    footerLinkHref="/login"
>
    <Form
        message={form?.message}
        submitButtonText="Register"
        {errors}
        {validateForm}
        onRedirect={() => {
            toast.success("Registered successfully!")
        }}
    >
        <UsernameField
            bind:value={$formData.username}
            error={$errors?.username?.[0] ?? form?.pb?.username?.message}
            {...$constraints.username}
        />
        <PasswordField
            bind:value={$formData.password}
            autocomplete="new-password"
            error={$errors?.password?.[0] ?? form?.pb?.password?.message}
            {...$constraints.password}
        />
    </Form>
</Wrapper>
