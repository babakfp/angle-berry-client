<script lang="ts">
    import { Collapsible } from "@ark-ui/svelte/collapsible"
    import IconCaretDownBold from "phosphor-icons-svelte/IconCaretDownBold.svelte"
    import toast from "svelte-hot-french-toast"
    import { snapshot } from "$app/navigation"
    import FormSubmitButton from "#/components/form/FormSubmitButton.svelte"
    import IssuesList from "#/components/form/IssuesList.svelte"
    import PasswordField from "#/components/form/PasswordField.svelte"
    import SimpleForm from "#/components/form/SimpleForm.svelte"
    import UsernameField from "#/components/form/UsernameField.svelte"
    import { LoginSchema } from "#/schemas/auth.ts"
    import AuthContentWrapper from "../(lib)/AuthContentWrapper.svelte"
    import { login } from "./data.remote.ts"

    snapshot({
        capture: () => login.fields.value(),
        restore: (value) => {
            login.fields.set(value)
            login.fields._password.set("")
        },
    })

    let isLoggingIn = $state(false)
    const messages = $derived.by(() => {
        const allIssues = login.fields.allIssues()
        return allIssues?.filter((issue) => !issue.path.length)
    })
</script>

<svelte:head>
    <title>Login</title>
</svelte:head>

<AuthContentWrapper
    title="Login"
    description="Welcome back! Please enter your details."
    footerText="Don't have an account?"
    footerLinkText="Register here"
    footerLinkHref="/register"
>
    <SimpleForm
        class={[
            "grid gap-4",
            { "pointer-events-none cursor-not-allowed": isLoggingIn },
        ]}
        {...login.preflight(LoginSchema).enhance(async (form) => {
            isLoggingIn = true
            try {
                if (await form.submit()) {
                    toast.success("Logged in successfully!")
                } else {
                    toast.error("Something went wrong!")
                }
            } catch {
                toast.error("Oh no! Something went wrong!")
            }
            isLoggingIn = false
        })}
    >
        {@render LoginWithoutRegistering()}

        <UsernameField
            {...login.fields.username.as("text")}
            error={login.fields.username.issues()?.[0]?.message}
        />
        <PasswordField
            {...login.fields._password.as("password")}
            autocomplete="current-password"
            error={login.fields._password.issues()?.[0]?.message}
        />
        <FormSubmitButton isLoading={isLoggingIn}>
            {isLoggingIn ? "Logging in" : "Login"}
        </FormSubmitButton>
        <IssuesList issues={messages} />
    </SimpleForm>
</AuthContentWrapper>

{#snippet LoginWithoutRegistering()}
    <Collapsible.Root>
        <Collapsible.Trigger class="btn btn-gray-light list-none gap-2 text-xs">
            Login Without Registering
            <Collapsible.Indicator class="group">
                <IconCaretDownBold
                    class="group-data-[state=open]:flip-y transition-all"
                />
            </Collapsible.Indicator>
        </Collapsible.Trigger>
        <Collapsible.Content
            class={[
                "overflow-hidden",
                "data-[state=open]:animate-collapsible-down",
                "data-[state=closed]:animate-collapsible-up",
            ]}
            style="--radix-collapsible-content-height: var(--height)"
        >
            <ul
                class="mt-2 list-inside list-disc space-y-1 rounded bg-gray-700 p-4 text-xs"
            >
                <li class="space-y-1">
                    <span class="font-semibold">Admin</span>
                    <ul class="list-inside list-disc space-y-1 pl-4">
                        <li>
                            Username: <code class="select-text">admin</code>
                        </li>
                        <li>
                            Password: <code class="select-text">
                                adminadmin
                            </code>
                        </li>
                    </ul>
                </li>
                <li class="space-y-1">
                    <span class="font-semibold">User</span>
                    <ul class="list-inside list-disc space-y-1 pl-4">
                        <li>
                            Username: <code class="select-text">user</code>
                        </li>
                        <li>
                            Password: <code class="select-text">useruser</code>
                        </li>
                    </ul>
                </li>
            </ul>
        </Collapsible.Content>
    </Collapsible.Root>
{/snippet}
