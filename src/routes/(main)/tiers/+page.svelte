<script lang="ts">
    import { redirectTierIndex } from "./data.remote.ts"

    const redirect = $derived(await redirectTierIndex())
</script>
