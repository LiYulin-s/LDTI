<script lang="ts">
	import { resolve } from '$app/paths';
	import * as m from '$lib/paraglide/messages';
	import { page } from '$app/state';
	import type { Pathname } from '$app/types';
	import { deLocalizeHref, locales, localizeHref, setLocale } from '$lib/paraglide/runtime';
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();

	const localeLabels: Record<(typeof locales)[number], string> = {
		en: 'EN',
		'zh-hans': '中文'
	};

	const basePath = $derived(deLocalizeHref(page.url.pathname));

	async function switchLocale(locale: (typeof locales)[number]) {
		await setLocale(locale);
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="min-h-screen bg-(--bg-base) text-(--ink)">
	<header class="sticky top-0 z-20 border-b border-black/10 bg-white/70 backdrop-blur">
		<div class="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
			<a href={resolve(localizeHref('/') as Pathname)} class="font-black tracking-wider">LDTI</a>
			<nav class="flex items-center gap-4 text-sm font-semibold">
				<a href={resolve(localizeHref('/') as Pathname)} class="hover:underline">{m.nav_home()}</a>
				<a href={resolve(localizeHref('/quiz') as Pathname)} class="hover:underline"
					>{m.nav_quiz()}</a
				>
				<a href={resolve(localizeHref('/result') as Pathname)} class="hover:underline"
					>{m.nav_result()}</a
				>
			</nav>
			<div class="dropdown dropdown-end">
				<button type="button" tabindex="0" class="btn btn-outline btn-sm">{m.nav_language()}</button
				>
				<ul class="dropdown-content menu z-1 w-40 rounded-box bg-base-100 p-2 shadow">
					{#each locales as locale (locale)}
						<li>
							<button type="button" class="w-full text-left" onclick={() => switchLocale(locale)}>
								{localeLabels[locale] ?? locale}
							</button>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</header>

	<main class="mx-auto w-full max-w-6xl px-4 py-8">
		{@render children()}
	</main>
</div>

<div style="display:none">
	{#each locales as locale (locale)}
		<a href={resolve(localizeHref(basePath, { locale }) as Pathname)}>{locale}</a>
	{/each}
</div>
