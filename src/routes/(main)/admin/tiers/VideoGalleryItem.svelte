<script lang="ts">
    import Checkbox from "#/components/form/Checkbox.svelte"
    import Video from "#/components/Video.svelte"

    let {
        src,
        checked = $bindable(false),
        group = $bindable([]),
        value,
        name = undefined,
        ...rest
    }: {
        src: string
        checked?: boolean
        group?: string[]
        value: string
        name?: string
        type?: "checkbox"
        "aria-invalid"?: boolean | "false" | "true"
        defaultChecked?: boolean
    } = $props()
</script>

<div class="grid gap-1">
    <Video {src} />
    <Checkbox
        class={["btn", checked ? "btn-brand!" : "btn-gray-outline"]}
        bind:checked
        bind:group
        {value}
        {name}
        {...rest}
    />
</div>
