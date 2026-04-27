export async function fetchJson<T>(
	input: RequestInfo | URL,
	init?: RequestInit,
): Promise<T> {
	const response = init ? await fetch(input, init) : await fetch(input);

	if (!response.ok) {
		throw new Error(`Request failed: ${response.status}`);
	}

	return response.json() as Promise<T>;
}
1;
