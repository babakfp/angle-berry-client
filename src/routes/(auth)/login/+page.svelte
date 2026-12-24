<script lang="ts">
    import { untrack } from "svelte"
    import toast from "svelte-hot-french-toast"
    import { valibot } from "sveltekit-superforms/adapters"
    import { superForm } from "sveltekit-superforms/client"
    import Form from "#/components/form/Form.svelte"
    import PasswordField from "#/components/form/PasswordField.svelte"
    import UsernameField from "#/components/form/UsernameField.svelte"
    import { LoginSchema } from "#/schemas/auth.ts"
    import Wrapper from "../(lib)/Wrapper.svelte"
    import LoginWithoutRegistering from "./(lib)/LoginWithoutRegistering.svelte"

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
        { validators: valibot(LoginSchema) },
    )

    export const snapshot = { capture, restore }
</script>

<svelte:head>
    <title>Login</title>
</svelte:head>

<Wrapper
    title="Login"
    description="Welcome back! Please enter your details."
    footerText="Don't have an account?"
    footerLinkText="Register here"
    footerLinkHref="/register"
>
    <Form
        message={form?.message}
        submitButtonText="Login"
        {errors}
        {validateForm}
        onRedirect={() => {
            toast.success("Logged in successfully!")
        }}
    >
        <LoginWithoutRegistering />

        <UsernameField
            bind:value={$formData.username}
            error={$errors?.username?.[0]
                ?? form?.pb?.username?.message
                ?? form?.pb?.identity?.message}
            {...$constraints.username}
        />
        <PasswordField
            bind:value={$formData.password}
            autocomplete="current-password"
            error={$errors?.password?.[0] ?? form?.pb?.password?.message}
            {...$constraints.password}
        />
    </Form>
</Wrapper>
