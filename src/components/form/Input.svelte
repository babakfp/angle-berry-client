<script lang="ts">
    import type { Snippet } from "svelte"
    import type { HTMLInputAttributes } from "svelte/elements"
    import Description from "#/components/form/Description.svelte"
    import Label from "#/components/form/Label.svelte"
    import InputNative from "./InputNative.svelte"
    import IconMinusCircleRegular from "phosphor-icons-svelte/IconMinusCircleRegular.svelte"
    import IconPlusCircleRegular from "phosphor-icons-svelte/IconPlusCircleRegular.svelte"
    import InputNumberButton from "#/components/form/InputNumberButton.svelte"

    let {
        label,
        value = $bindable(""),
        error,
        min,
        max,
        buttons,
        ...rest
    }: HTMLInputAttributes & {
        label?: string
        error?: string
        buttons?: Snippet
    } = $props()

    const incrementNumber = () => {
        if (max) {
            if (Number(value) < Number(max)) {
                value = Number(value) + 1
            }
        } else {
            value = Number(value) + 1
        }
    }

    const decrementNumber = () => {
        if (min || min === 0) {
            if (Number(value) > Number(min)) {
                value = Number(value) - 1
            }
        } else {
            value = Number(value) - 1
        }
    }

    const handleNumberValueCorrection = () => {
        if (rest.type !== "number") return

        if (max && Number(value) > Number(max)) {
            value = max
        }
        if ((min || min === 0) && Number(value) < Number(min)) {
            value = min
        }
    }
</script>

<div class="group grid">
    {#if label}
        <Label
            class="justify-self-start"
            {label}
            required={rest.required}
            for={rest.name}
        />
    {/if}

    <div class="relative mt-0.5">
        <InputNative
            {...rest}
            bind:value
            onInput={handleNumberValueCorrection}
            {min}
            {max}
        />

        <div
            class={[
                "bg-background hide focus-within:show group-hover:show peer-focus:show absolute top-0.5 right-0.5 bottom-0.5 flex h-[calc(calc(100%-4px))] items-center rounded-r duration-150",
                { "px-1.5": rest.type !== "number" },
            ]}
        >
            {#if rest.type === "number"}
                <InputNumberButton
                    class="pr-0.5 pl-2.5"
                    disabled={Boolean(
                        (min || min === 0) && Number(value) <= Number(min),
                    )}
                    onClick={decrementNumber}
                >
                    <IconMinusCircleRegular class="text-lg" />
                </InputNumberButton>

                <InputNumberButton
                    class="pr-2.5 pl-0.5"
                    disabled={Boolean(max && Number(value) >= Number(max))}
                    onClick={incrementNumber}
                >
                    <IconPlusCircleRegular class="text-lg" />
                </InputNumberButton>
            {:else if buttons}
                {@render buttons()}
            {/if}
        </div>
    </div>

    {#if error}
        <Description variant="error" class="mt-1">{error}</Description>
    {/if}
</div>
