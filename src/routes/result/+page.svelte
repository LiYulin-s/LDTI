<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { clearAnswers, loadAnswers } from '$lib/ldti/session';
	import { calculateResult, isComplete, type AxisResult } from '$lib/ldti/scoring';
	import { localizeHref } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages';
	import { t } from '$lib/ldti/i18n';
	import SvelteMarkdown from 'svelte-markdown';

	let loading = $state(true);
	let result = $state<ReturnType<typeof calculateResult> | null>(null);

	onMount(async () => {
		const answers = loadAnswers();
		if (!isComplete(answers)) {
			loading = false;
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			await goto(localizeHref('/quiz'), { replaceState: true });
			return;
		}

		result = calculateResult(answers);
		loading = false;
	});

	function axisLabel(axis: AxisResult['axis']) {
		return t(`axis_${axis}_label`);
	}

	function letterLabel(letter: AxisResult['firstLetter'] | AxisResult['secondLetter']) {
		return t(`letter_${letter}`);
	}

	function dominantPercent(axis: AxisResult) {
		return axis.dominant === axis.firstLetter ? axis.firstPercent : axis.secondPercent;
	}

	function axisGap(axis: AxisResult) {
		return Math.abs(axis.firstPercent - axis.secondPercent);
	}

	function axisIntensityKey(axis: AxisResult) {
		const gap = axisGap(axis);
		if (gap >= 40) {
			return 'result_axis_intensity_strong';
		}

		if (gap >= 20) {
			return 'result_axis_intensity_moderate';
		}

		return 'result_axis_intensity_balanced';
	}

	async function retake() {
		clearAnswers();
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		await goto(localizeHref('/quiz'));
	}
</script>

<svelte:head>
	<title>{m.result_title()} - {m.site_title()}</title>
</svelte:head>

{#if loading}
	<section class="py-10">
		<span class="loading loading-lg loading-spinner"></span>
	</section>
{:else if result}
	<section class="space-y-6">
		<header class="space-y-2">
			<h1 class="text-3xl font-black">{m.result_title()}</h1>
			<p class="text-black/70">{m.result_subtitle()}</p>
		</header>

		<article class="card border border-black/10 bg-white shadow-md">
			<div class="card-body gap-4">
				<p class="text-sm tracking-[0.18em] text-black/60 uppercase">
					{t('result_code_label', { code: result.code })}
				</p>
				<h2 class="text-4xl font-black">{result.code}</h2>
				<h3 class="text-xl font-bold">{t(`result_type_${result.code}_title`)}</h3>
				<p class="text-black/75">{t(`result_type_${result.code}_body`)}</p>
				<div class="space-y-2 rounded-lg border border-black/10 bg-black/2 p-4">
					<p class="text-xs font-semibold tracking-[0.14em] text-black/60 uppercase">
						{m.result_profile_title()}
					</p>
					<div
						class="prose prose-sm max-w-none text-black/80 prose-headings:text-black prose-p:text-black/80 prose-strong:text-black prose-li:text-black/80"
					>
						<SvelteMarkdown source={t(`result_type_${result.code}_detail`)} />
					</div>
				</div>
				<div class="space-y-2 rounded-lg border border-black/10 bg-white p-4">
					<p class="text-xs font-semibold tracking-[0.14em] text-black/60 uppercase">
						{m.result_celebrities_title()}
					</p>
					<p class="text-sm text-black/80">{t(`result_type_${result.code}_celebrities`)}</p>
					<p class="text-xs text-black/55">{m.result_celebrities_note()}</p>
				</div>
			</div>
		</article>

		<section class="card border border-black/10 bg-white shadow-md">
			<div class="card-body gap-4">
				<h3 class="join join-vertical card-title">{m.result_axis_title()}</h3>
				{#each result.axes as axis (axis.axis)}
					<div class="collapse-arrow collapse join-item border border-black/10 bg-black/2">
						<input type="radio" name="my-accordion-4" />
						<div
							class="collapse-title min-h-0 px-3 py-2 text-xs font-semibold tracking-[0.12em] text-black/65"
						>
							<div class="flex items-center justify-between text-sm">
								<span>{axisLabel(axis.axis)}</span>
								<span>{axis.dominant}</span>
							</div>
							<progress
								class="progress w-full progress-secondary"
								max="100"
								value={axis.firstPercent}
							></progress>
							<div class="flex items-center justify-between text-xs text-black/70">
								<span>{letterLabel(axis.firstLetter)} {axis.firstPercent}%</span>
								<span>{letterLabel(axis.secondLetter)} {axis.secondPercent}%</span>
							</div>
						</div>
						<div class="collapse-content space-y-1 px-3 pb-3 text-sm leading-6 text-black/75">
							<p>
								{t('result_axis_focus_line', {
									letter: letterLabel(axis.dominant),
									percent: dominantPercent(axis)
								})}
							</p>
							<p>
								{t('result_axis_gap_line', {
									gap: axisGap(axis),
									intensity: t(axisIntensityKey(axis))
								})}
							</p>
							<p>{t(`result_axis_letter_${axis.dominant}_detail`)}</p>
						</div>
					</div>
				{/each}
			</div>
		</section>

		<p class="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
			{m.result_disclaimer()}
		</p>

		<div class="flex flex-wrap gap-2">
			<button type="button" class="btn btn-primary" onclick={retake}>{m.result_retake()}</button>
			<a class="btn" href={localizeHref('/')}>{m.result_back_home()}</a>
		</div>
	</section>
{:else}
	<p class="text-sm text-black/60">{m.result_missing_answers()}</p>
{/if}
