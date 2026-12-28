export interface InvalidField {
  field: string
  message: string
}

interface ProblemDetail {
  detail?: string
  errors?: InvalidField[]
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

const FALLBACK_MESSAGE = 'Không thể kết nối đến máy chủ. Vui lòng thử lại.'

/** Reports a failed API call. */
export class ApiError extends Error {
  /** HTTP status, or 0 when no response arrived. */
  readonly status: number
  /** Fields the server rejected, empty unless validation failed. */
  readonly errors: InvalidField[]

  constructor(status: number, problem: ProblemDetail = {}) {
    super(problem.detail ?? FALLBACK_MESSAGE)
    this.name = 'ApiError'
    this.status = status
    this.errors = problem.errors ?? []
  }
}

/** Calls the back end at `/api` + `path` and throws an `ApiError` on any failure. */
export async function api<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = options

  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0)
  }

  if (!response.ok) throw new ApiError(response.status, await readProblem(response))

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

async function readProblem(response: Response): Promise<ProblemDetail | undefined> {
  // a proxy in front of the back end answers with its own HTML or empty body
  if (!response.headers.get('Content-Type')?.includes('application/problem+json')) return undefined
  return response.json()
}
