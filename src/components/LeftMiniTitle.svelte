<script>
    let props = $props();
    const Icon = props.icon;
</script>

<div
    class="titles my-5 ml-10 flex w-fit items-center rounded-2xl border-2 border-slate-400 px-4 pt-4.5 pb-4 text-left text-xl font-semibold  "
>
    <div class="flex -translate-y-1.25 items-center gap-3">
        <div class="relative flex w-8">
            <Icon class="absolute left-0 z-10 -translate-y-1.5" viewBox="0 0 25 25" />
        </div>
    </div>
    <h1>&nbsp;{props.name}</h1>
</div>
