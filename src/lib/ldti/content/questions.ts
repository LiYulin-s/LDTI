export type Axis = 'IS' | 'OH' | 'MU' | 'PE';

export type Letter = 'I' | 'S' | 'O' | 'H' | 'M' | 'U' | 'P' | 'E';

export type LikertValue = -2 | -1 | 0 | 1 | 2;

export interface Question {
	id: number;
	axis: Axis;
	positive: Letter;
	messageKey: string;
}

export interface LikertOption {
	value: LikertValue;
	messageKey: string;
	btnStyle: string;
}

interface AxisDefinition {
	axis: Axis;
	first: Letter;
	second: Letter;
}

export const likertOptions: LikertOption[] = [
	{ value: -2, messageKey: 'option_strongly_disagree', btnStyle: 'btn-error' },
	{ value: -1, messageKey: 'option_disagree', btnStyle: 'btn-warning' },
	{ value: 0, messageKey: 'option_neutral', btnStyle: 'btn-info' },
	{ value: 1, messageKey: 'option_agree', btnStyle: 'btn-accent' },
	{ value: 2, messageKey: 'option_strongly_agree', btnStyle: 'btn-success' }
];

const axisDefinitions: AxisDefinition[] = [
	{ axis: 'IS', first: 'I', second: 'S' },
	{ axis: 'OH', first: 'O', second: 'H' },
	{ axis: 'MU', first: 'M', second: 'U' },
	{ axis: 'PE', first: 'P', second: 'E' }
];

const questionsPerAxis = 24;

export const questions: Question[] = axisDefinitions.flatMap((definition, axisIndex) =>
	Array.from({ length: questionsPerAxis }, (_, indexInAxis) => {
		const id = axisIndex * questionsPerAxis + indexInAxis + 1;
		const positive = indexInAxis % 2 === 0 ? definition.first : definition.second;
		return {
			id,
			axis: definition.axis,
			positive,
			messageKey: `quiz_question_${String(id).padStart(3, '0')}`
		};
	})
);

export const totalQuestions = questions.length;
