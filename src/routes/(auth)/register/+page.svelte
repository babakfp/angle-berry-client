<script lang="ts">
    import toast from "svelte-hot-french-toast"
    import { snapshot } from "$app/navigation"
    import { page } from "$app/state"
    import FormSubmitButton from "#/components/form/FormSubmitButton.svelte"
    import IssuesList from "#/components/form/IssuesList.svelte"
    import PasswordField from "#/components/form/PasswordField.svelte"
    import SimpleForm from "#/components/form/SimpleForm.svelte"
    import UsernameField from "#/components/form/UsernameField.svelte"
    import { RegisterSchema } from "#/schemas/auth.ts"
    import AuthContentWrapper from "../(lib)/AuthContentWrapper.svelte"
    import { register } from "./data.remote.ts"

    snapshot({
        capture: () => register.fields.value(),
        restore: (value) => {
            register.fields.set(value)
            register.fields._password.set("")
        },
    })

    let isRegistering = $state(false)
    const messages = $derived.by(() => {
        const allIssues = register.fields.allIssues()
        return allIssues?.filter((issue) => !issue.path.length)
    })
</script>

<svelte:head>
    <title>Register</title>
</svelte:head>

<AuthContentWrapper
    title="Register"
    description="Welcome, please enter your details."
    footerText="Already have an account?"
    footerLinkText="Login here"
    footerLinkHref="/login"
>
    <SimpleForm
        class={[
            "grid gap-4",
            { "pointer-events-none cursor-not-allowed": isRegistering },
        ]}
        {...register.preflight(RegisterSchema).enhance(async (form) => {
            isRegistering = true
            try {
                if (await form.submit()) {
                    form.element.reset()

                    toast.success("Registered successfully!")
                } else {
                    toast.error("Something went wrong!")
                }
            } catch {
                toast.error("Oh no! Something went wrong!")
            }
            isRegistering = false
        })}
    >
        <UsernameField
            {...register.fields.username.as("text")}
            error={register.fields.username.issues()?.[0]?.message}
        />
        <PasswordField
            {...register.fields._password.as("password")}
            autocomplete="new-password"
            error={register.fields._password.issues()?.[0]?.message}
        />
        <input
            {...register.fields.inviterId.as(
                "hidden",
                page.url.searchParams.get("id") ?? "",
            )}
        />
        <FormSubmitButton isLoading={isRegistering}>
            {isRegistering ? "Registering" : "Register"}
        </FormSubmitButton>
        <IssuesList issues={messages} />
    </SimpleForm>
</AuthContentWrapper>
