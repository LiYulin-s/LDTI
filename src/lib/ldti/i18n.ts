import * as messages from '$lib/paraglide/messages';

type MessageFn = (inputs?: Record<string, unknown>) => string;

const dictionary = messages as unknown as Record<string, MessageFn>;

export function t(messageKey: string, inputs?: Record<string, unknown>) {
	const resolver = dictionary[messageKey];
	if (typeof resolver === 'function') {
		return resolver(inputs);
	}

	return messageKey;
}
