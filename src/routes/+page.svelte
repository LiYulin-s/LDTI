<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Pathname } from '$app/types';
	import * as m from '$lib/paraglide/messages';
	import { totalQuestions } from '$lib/ldti/content/questions';
	import { localizeHref } from '$lib/paraglide/runtime';
</script>

<svelte:head>
	<title>{m.site_title()}</title>
</svelte:head>

<section class="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
	<div class="space-y-6">
		<p
			class="inline-flex rounded-full border border-black/20 bg-white px-4 py-1 text-xs font-bold tracking-[0.2em] uppercase"
		>
			{m.home_badge()}
		</p>
		<h1 class="text-4xl leading-tight font-black md:text-6xl">{m.home_title()}</h1>
		<p class="max-w-xl text-lg text-black/70">{m.home_description()}</p>
		<div class="flex flex-wrap gap-3">
			<a class="btn btn-lg btn-primary" href={resolve(localizeHref('/quiz') as Pathname)}
				>{m.home_start()}</a
			>
		</div>
		<p class="text-sm text-black/60">{m.home_disclaimer()}</p>
	</div>

	<div class="card border border-black/10 bg-white shadow-xl">
		<div class="card-body">
			<h2 class="card-title">{m.home_points_title()}</h2>
			<ul class="space-y-2 text-sm md:text-base">
				<li>• {m.home_point_01()}</li>
				<li>• {m.home_point_02()}</li>
				<li>• {m.home_point_03()}</li>
				<li>• {m.home_point_04()}</li>
				<li>• {totalQuestions} questions loaded</li>
			</ul>
		</div>
	</div>
</section>
