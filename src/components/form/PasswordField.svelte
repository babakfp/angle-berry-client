<script lang="ts">
    import type { FullAutoFill, HTMLInputAttributes } from "svelte/elements"
    import Input from "./Input.svelte"

    let {
        value = $bindable(""),
        autocomplete,
        error,
        ...rest
    }: {
        value?: HTMLInputAttributes["value"]
        autocomplete: FullAutoFill
        error?: string
        [key: string]: any
    } = $props()

    let isPasswordVisible = $state(false)
</script>

<Input
    bind:value
    name="password"
    label="Password"
    placeholder="A secret that remains undiscovered"
    {autocomplete}
    {...rest}
    type={isPasswordVisible ? "text" : "password"}
    {error}
>
    {#snippet buttons()}
        {@render toggleVisibilityButton()}
    {/snippet}
</Input>

{#snippet toggleVisibilityButton()}
    {#if value}
        <button
            type="button"
            class="btn btn-gray-light text-2xs h-7 overflow-hidden"
            onclick={() => (isPasswordVisible = !isPasswordVisible)}
        >
            <span class={["duration-150", { hide: isPasswordVisible }]}>
                Show
            </span>
            <span
                class={["absolute duration-150", { hide: !isPasswordVisible }]}
            >
                Hide
            </span>
        </button>
    {/if}
{/snippet}
