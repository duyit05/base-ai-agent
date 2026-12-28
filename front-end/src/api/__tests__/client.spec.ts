import { afterEach, describe, expect, it, vi } from 'vitest'

import { api, ApiError } from '../client'

function stubFetch(response: Response | Error) {
  const fetchStub = vi.fn<typeof fetch>()
  if (response instanceof Error) fetchStub.mockRejectedValue(response)
  else fetchStub.mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchStub)
  return fetchStub
}

async function catchApiError(call: Promise<unknown>) {
  const error = await call.catch((reason: unknown) => reason)
  expect(error).toBeInstanceOf(ApiError)
  return error as ApiError
}

describe('api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends the body as JSON under the /api prefix the proxy forwards', async () => {
    const fetchStub = stubFetch(Response.json({ id: 1 }))

    await expect(api('/users', { method: 'POST', body: { name: 'Lan' } })).resolves.toEqual({
      id: 1,
    })

    expect(fetchStub).toHaveBeenCalledWith('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name":"Lan"}',
    })
  })

  it.each([200, 204])('accepts a %i response without a body', async (status) => {
    stubFetch(new Response(null, { status }))

    await expect(api('/logout', { method: 'POST' })).resolves.toBeUndefined()
  })

  it('exposes the rejected fields so a form can show each message', async () => {
    const errors = [{ field: 'name', message: 'must not be blank' }]
    stubFetch(
      new Response(JSON.stringify({ detail: 'Invalid request content.', errors }), {
        status: 400,
        headers: { 'Content-Type': 'application/problem+json' },
      }),
    )

    const error = await catchApiError(api('/users'))

    expect(error.status).toBe(400)
    expect(error.message).toBe('Invalid request content.')
    expect(error.errors).toEqual(errors)
  })

  it('keeps the status when a proxy answers with HTML', async () => {
    stubFetch(
      new Response('<h1>Bad Gateway</h1>', {
        status: 502,
        headers: { 'Content-Type': 'text/html' },
      }),
    )

    const error = await catchApiError(api('/users'))

    expect(error.status).toBe(502)
    expect(error.message).not.toBe('')
    expect(error.errors).toEqual([])
  })

  it('reports a network failure as an ApiError so callers handle one type', async () => {
    stubFetch(new TypeError('Failed to fetch'))

    expect((await catchApiError(api('/users'))).status).toBe(0)
  })
})
