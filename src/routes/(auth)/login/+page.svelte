<script lang="ts">
    import { Collapsible } from "@ark-ui/svelte/collapsible"
    import IconCaretDownBold from "phosphor-icons-svelte/IconCaretDownBold.svelte"
    import { untrack } from "svelte"
    import toast from "svelte-hot-french-toast"
    import { valibot } from "sveltekit-superforms/adapters"
    import { superForm } from "sveltekit-superforms/client"
    import Form from "#/components/form/Form.svelte"
    import PasswordField from "#/components/form/PasswordField.svelte"
    import UsernameField from "#/components/form/UsernameField.svelte"
    import { LoginSchema } from "#/schemas/auth.ts"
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
        {@render LoginWithoutRegistering()}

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
