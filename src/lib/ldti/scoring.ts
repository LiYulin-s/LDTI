import { questions, type Axis, type Letter, type LikertValue } from '$lib/ldti/content/questions';

const axisPairs: Record<Axis, readonly [Letter, Letter]> = {
	IS: ['I', 'S'],
	OH: ['O', 'H'],
	MU: ['M', 'U'],
	PE: ['P', 'E']
};

const axisOrder: Axis[] = ['IS', 'OH', 'MU', 'PE'];

const maxPerQuestion = 2;

export interface AxisResult {
	axis: Axis;
	firstLetter: Letter;
	secondLetter: Letter;
	score: number;
	firstPercent: number;
	secondPercent: number;
	dominant: Letter;
}

export interface LdtiResult {
	code: string;
	axes: AxisResult[];
}

export function isComplete(
	answers: ReadonlyArray<number | null | undefined>
): answers is LikertValue[] {
	return answers.length === questions.length && answers.every((value) => isLikertValue(value));
}

export function calculateResult(answers: ReadonlyArray<LikertValue>): LdtiResult {
	if (answers.length !== questions.length) {
		throw new Error('Answer count does not match question count.');
	}

	const axisScores: Record<Axis, number> = {
		IS: 0,
		OH: 0,
		MU: 0,
		PE: 0
	};

	for (let index = 0; index < questions.length; index += 1) {
		const question = questions[index];
		const answer = answers[index];
		if (!isLikertValue(answer)) {
			throw new Error(`Invalid answer at index ${index}.`);
		}

		const [firstLetter] = axisPairs[question.axis];
		const direction = question.positive === firstLetter ? 1 : -1;
		axisScores[question.axis] += answer * direction;
	}

	const axes = axisOrder.map((axis) => buildAxisResult(axis, axisScores[axis]));
	const code = axes.map((axisResult) => axisResult.dominant).join('');

	return { code, axes };
}

function buildAxisResult(axis: Axis, score: number): AxisResult {
	const [firstLetter, secondLetter] = axisPairs[axis];
	const questionsInAxis = questions.filter((question) => question.axis === axis).length;
	const maxAbsScore = questionsInAxis * maxPerQuestion;
	const normalized = clamp(score / maxAbsScore, -1, 1);
	const firstPercent = Math.round(50 + normalized * 50);
	const secondPercent = 100 - firstPercent;
	const dominant = score >= 0 ? firstLetter : secondLetter;

	return {
		axis,
		firstLetter,
		secondLetter,
		score,
		firstPercent,
		secondPercent,
		dominant
	};
}

function clamp(value: number, min: number, max: number) {
	return Math.max(min, Math.min(max, value));
}

function isLikertValue(value: number | null | undefined): value is LikertValue {
	return value === -2 || value === -1 || value === 0 || value === 1 || value === 2;
}
