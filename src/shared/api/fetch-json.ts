function getRequestUrl(input: RequestInfo | URL) {
  return typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
}

export async function fetchJson(input: RequestInfo | URL, init?: RequestInit): Promise<unknown> {
  const response = init ? await fetch(input, init) : await fetch(input);

  if (!response.ok) {
    const responseText = await response.text();
    const details = responseText.trim().slice(0, 300);
    const requestUrl = getRequestUrl(input);

    throw new Error(
      details
        ? `Request failed: ${response.status} ${response.statusText} (${requestUrl}). ${details}`
        : `Request failed: ${response.status} ${response.statusText} (${requestUrl})`,
    );
  }

  if (response.status === 204) {
    return null;
  }

  const responseText = await response.text();

  if (responseText.trim() === "") {
    return null;
  }

  try {
    return JSON.parse(responseText) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    throw new Error(`Invalid JSON response (${getRequestUrl(input)}). ${message}`);
  }
}
