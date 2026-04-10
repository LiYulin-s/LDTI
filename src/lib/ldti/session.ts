import { totalQuestions, type LikertValue } from '$lib/ldti/content/questions';

const answersStorageKey = 'ldti.quiz.answers.v1';

export function createEmptyAnswers(): Array<LikertValue | null> {
	return Array.from({ length: totalQuestions }, () => null);
}

export function loadAnswers(): Array<LikertValue | null> {
	if (!isBrowser()) {
		return createEmptyAnswers();
	}

	const raw = window.sessionStorage.getItem(answersStorageKey);
	if (!raw) {
		return createEmptyAnswers();
	}

	try {
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed) || parsed.length !== totalQuestions) {
			return createEmptyAnswers();
		}

		return parsed.map((entry) => (isLikertValue(entry) ? entry : null));
	} catch {
		return createEmptyAnswers();
	}
}

export function saveAnswers(answers: ReadonlyArray<LikertValue | null>) {
	if (!isBrowser()) {
		return;
	}

	window.sessionStorage.setItem(answersStorageKey, JSON.stringify(answers));
}

export function clearAnswers() {
	if (!isBrowser()) {
		return;
	}

	window.sessionStorage.removeItem(answersStorageKey);
}

function isLikertValue(value: unknown): value is LikertValue {
	return value === -2 || value === -1 || value === 0 || value === 1 || value === 2;
}

function isBrowser() {
	return typeof window !== 'undefined';
}
