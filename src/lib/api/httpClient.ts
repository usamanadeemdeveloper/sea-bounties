export class HttpError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }
}

export interface ApiEndpointContract<TRequest, TResponse> {
  request: TRequest;
  response: TResponse;
}

export interface HttpRequestOptions extends Omit<RequestInit, 'method' | 'body'> {
  params?: Record<string, string | number | boolean | undefined>;
}

export interface HttpClient {
  get<TEndpoint extends ApiEndpointContract<undefined, unknown>>(
    url: string,
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']>;
  post<TEndpoint extends ApiEndpointContract<unknown, unknown>>(
    url: string,
    body: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']>;
  put<TEndpoint extends ApiEndpointContract<unknown, unknown>>(
    url: string,
    body: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']>;
  patch<TEndpoint extends ApiEndpointContract<unknown, unknown>>(
    url: string,
    body: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']>;
  delete<TEndpoint extends ApiEndpointContract<undefined, unknown>>(
    url: string,
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']>;
  postForm<TEndpoint extends ApiEndpointContract<FormData, unknown>>(
    url: string,
    formData: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']>;
  postStream<TEndpoint extends ApiEndpointContract<unknown, ReadableStream<Uint8Array>>>(
    url: string,
    body: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']>;
}

function buildUrl(
  url: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  if (!params) return url;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `${url}${url.includes('?') ? '&' : '?'}${query}` : url;
}

async function parseErrorResponse(res: Response): Promise<HttpError> {
  let message = `Request failed (${res.status})`;
  let code: string | undefined;

  try {
    const json = (await res.json()) as {
      message?: unknown;
      error?: unknown;
      code?: unknown;
    };

    if (typeof json.message === 'string' && json.message.trim()) {
      message = json.message;
    } else if (typeof json.error === 'string' && json.error.trim()) {
      message = json.error;
    } else if (
      typeof json.error === 'object' &&
      json.error !== null &&
      'message' in json.error &&
      typeof (json.error as { message?: unknown }).message === 'string'
    ) {
      message = (json.error as { message: string }).message;
    }

    if (typeof json.code === 'string') {
      code = json.code;
    } else if (
      typeof json.error === 'object' &&
      json.error !== null &&
      'code' in json.error
    ) {
      const errCode = (json.error as { code?: unknown }).code;
      if (typeof errCode === 'string' || typeof errCode === 'number') {
        code = String(errCode);
      }
    }
  } catch {
    // Response was not JSON
  }

  if (res.status === 429 && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('security:notice', { detail: { message } }));
  }

  return new HttpError(message, res.status, code);
}

async function requestJson<TResponse, TBody = undefined>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  body?: TBody,
  options?: HttpRequestOptions
): Promise<TResponse> {
  const { params, headers, ...init } = options ?? {};
  const hasJsonBody = body !== undefined && !(body instanceof FormData);

  const res = await fetch(buildUrl(url, params), {
    ...init,
    method,
    headers: {
      ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as TResponse;
}

async function requestStream<TBody>(
  url: string,
  body: TBody,
  options?: HttpRequestOptions
): Promise<ReadableStream<Uint8Array>> {
  const { params, headers, ...init } = options ?? {};

  const res = await fetch(buildUrl(url, params), {
    ...init,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok || !res.body) {
    throw await parseErrorResponse(res);
  }

  return res.body;
}

export const httpClient: HttpClient = {
  get<TEndpoint extends ApiEndpointContract<undefined, unknown>>(
    url: string,
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']> {
    return requestJson<TEndpoint['response']>('GET', url, undefined, options);
  },

  post<TEndpoint extends ApiEndpointContract<unknown, unknown>>(
    url: string,
    body: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']> {
    return requestJson<TEndpoint['response'], TEndpoint['request']>(
      'POST',
      url,
      body,
      options
    );
  },

  put<TEndpoint extends ApiEndpointContract<unknown, unknown>>(
    url: string,
    body: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']> {
    return requestJson<TEndpoint['response'], TEndpoint['request']>(
      'PUT',
      url,
      body,
      options
    );
  },

  patch<TEndpoint extends ApiEndpointContract<unknown, unknown>>(
    url: string,
    body: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']> {
    return requestJson<TEndpoint['response'], TEndpoint['request']>(
      'PATCH',
      url,
      body,
      options
    );
  },

  delete<TEndpoint extends ApiEndpointContract<undefined, unknown>>(
    url: string,
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']> {
    return requestJson<TEndpoint['response']>('DELETE', url, undefined, options);
  },

  postForm<TEndpoint extends ApiEndpointContract<FormData, unknown>>(
    url: string,
    formData: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']> {
    return requestJson<TEndpoint['response'], FormData>(
      'POST',
      url,
      formData,
      options
    );
  },

  postStream<TEndpoint extends ApiEndpointContract<unknown, ReadableStream<Uint8Array>>>(
    url: string,
    body: TEndpoint['request'],
    options?: HttpRequestOptions
  ): Promise<TEndpoint['response']> {
    return requestStream<TEndpoint['request']>(url, body, options);
  },
};
