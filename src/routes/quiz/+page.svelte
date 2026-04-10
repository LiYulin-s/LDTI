<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import {
		likertOptions,
		questions,
		totalQuestions,
		type LikertValue
	} from '$lib/ldti/content/questions';
	import { t } from '$lib/ldti/i18n';
	import { clearAnswers, createEmptyAnswers, loadAnswers, saveAnswers } from '$lib/ldti/session';
	import { isComplete } from '$lib/ldti/scoring';
	import { localizeHref } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages';

	let answers = $state<Array<LikertValue | null>>(createEmptyAnswers());
	let currentIndex = $state(0);
	let submitAttempted = $state(false);
	let autoAdvanceToken = 0;

	onMount(() => {
		answers = loadAnswers();
		const firstUnanswered = answers.findIndex((answer) => answer === null);
		currentIndex = firstUnanswered === -1 ? totalQuestions - 1 : firstUnanswered;
	});

	const answeredCount = $derived(answers.filter((answer) => answer !== null).length);
	const currentQuestion = $derived(questions[currentIndex]);
	const currentValue = $derived(answers[currentIndex]);
	const canGoPrevious = $derived(currentIndex > 0);
	const canGoNext = $derived(currentIndex < totalQuestions - 1);
	const allAnswered = $derived(isComplete(answers));
	const progressPercent = $derived(Math.round(((currentIndex + 1) / totalQuestions) * 100));

	function choose(value: LikertValue) {
		answers[currentIndex] = value;
		saveAnswers(answers);

		const indexAtPick = currentIndex;
		autoAdvanceToken += 1;
		const token = autoAdvanceToken;
		if (indexAtPick >= totalQuestions - 1) {
			return;
		}

		setTimeout(() => {
			if (token !== autoAdvanceToken) {
				return;
			}
			if (currentIndex !== indexAtPick) {
				return;
			}
			currentIndex += 1;
		}, 120);
	}

	function previous() {
		autoAdvanceToken += 1;
		if (!canGoPrevious) {
			return;
		}
		currentIndex -= 1;
	}

	function next() {
		autoAdvanceToken += 1;
		if (!canGoNext) {
			return;
		}
		currentIndex += 1;
	}

	async function finish() {
		submitAttempted = true;
		if (!isComplete(answers)) {
			return;
		}
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		await goto(localizeHref('/result'));
	}

	function restart() {
		autoAdvanceToken += 1;
		clearAnswers();
		answers = createEmptyAnswers();
		currentIndex = 0;
		submitAttempted = false;
	}
</script>

<svelte:head>
	<title>{m.quiz_title()} - {m.site_title()}</title>
</svelte:head>

<section class="space-y-6">
	<header class="space-y-2">
		<h1 class="text-3xl font-black">{m.quiz_title()}</h1>
		<p class="text-black/70">{m.quiz_description()}</p>
	</header>

	<div class="space-y-2">
		<div class="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
			<p>{t('quiz_progress', { current: currentIndex + 1, total: totalQuestions })}</p>
			<p>{t('quiz_answered', { answered: answeredCount })}</p>
		</div>
		<progress class="progress w-full progress-primary" max="100" value={progressPercent}></progress>
	</div>

	<article class="card border border-black/10 bg-white shadow-md">
		<div class="card-body gap-6">
			<p class="text-lg leading-relaxed font-semibold">{t(currentQuestion.messageKey)}</p>

			<div class="grid gap-2 md:grid-cols-5">
				{#each likertOptions as option (option.value)}
					<button
						type="button"
						class={`btn h-auto min-h-16 text-center text-xs md:text-sm ${currentValue === option.value ? '' : 'btn-outline'} ${option.btnStyle}`}
						onclick={() => choose(option.value)}
					>
						{t(option.messageKey)}
					</button>
				{/each}
			</div>
		</div>
	</article>

	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="flex gap-2">
			<button type="button" class="btn btn-ghost" onclick={restart}>Reset</button>
		</div>

		<div class="flex gap-2">
			<button type="button" class="btn" onclick={previous} disabled={!canGoPrevious}>
				{m.quiz_previous()}
			</button>
			{#if canGoNext}
				<button type="button" class="btn btn-primary" onclick={next}>
					{m.quiz_next()}
				</button>
			{:else}
				<button type="button" class="btn btn-primary" onclick={finish}>{m.quiz_finish()}</button>
			{/if}
		</div>
	</div>

	{#if submitAttempted && !allAnswered}
		<p class="rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error">
			{m.quiz_incomplete_hint()}
		</p>
	{/if}
</section>
