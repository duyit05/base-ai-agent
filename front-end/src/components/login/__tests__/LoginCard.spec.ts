import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { mount } from '@vue/test-utils'
import LoginCard from '../LoginCard.vue'

const EMAIL = '#login-email'
const PASSWORD = '#login-password'

function mountCard() {
  return mount(LoginCard, { attachTo: document.body })
}

async function fillAndSubmit(
  wrapper: ReturnType<typeof mountCard>,
  email: string,
  password: string,
) {
  await wrapper.get(EMAIL).setValue(email)
  await wrapper.get(PASSWORD).setValue(password)
  await wrapper.get('form').trigger('submit')
}

describe('LoginCard', () => {
  let wrapper: ReturnType<typeof mountCard>

  beforeEach(() => {
    vi.useFakeTimers()
    wrapper = mountCard()
  })

  afterEach(() => {
    wrapper.unmount()
    vi.useRealTimers()
  })

  it.each(['lan', 'lan@', 'lan@congty', 'lan @congty.vn'])(
    'refuses to send the malformed email "%s"',
    async (email) => {
      await fillAndSubmit(wrapper, email, 'matkhau123')

      expect(wrapper.get(EMAIL).attributes('aria-invalid')).toBe('true')
      expect(wrapper.get('#login-email-error').text()).not.toBe('')
      expect(wrapper.get('form').attributes('aria-busy')).toBe('false')
    },
  )

  it('refuses to send a password that is too short', async () => {
    await fillAndSubmit(wrapper, 'lan@congty.vn', '1234567')

    expect(wrapper.get(PASSWORD).attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('form').attributes('aria-busy')).toBe('false')
  })

  it('moves focus to the first field that needs fixing', async () => {
    await fillAndSubmit(wrapper, 'lan@congty.vn', '')

    expect(document.activeElement?.id).toBe('login-password')
  })

  it('does not complain about a field the user has only tabbed through', async () => {
    await wrapper.get(EMAIL).trigger('blur')

    expect(wrapper.find('#login-email-error').exists()).toBe(false)
  })

  it('clears an error as soon as the value is fixed', async () => {
    await wrapper.get(EMAIL).setValue('lan')
    await wrapper.get(EMAIL).trigger('blur')
    expect(wrapper.find('#login-email-error').exists()).toBe(true)

    await wrapper.get(EMAIL).setValue('lan@congty.vn')
    expect(wrapper.find('#login-email-error').exists()).toBe(false)
  })

  it('reveals and hides the password without losing it or submitting', async () => {
    await wrapper.get(PASSWORD).setValue('matkhau123')
    const toggle = wrapper.get('button[type="button"]')

    await toggle.trigger('click')
    expect(wrapper.get(PASSWORD).attributes('type')).toBe('text')
    expect(toggle.attributes('aria-label')).toBe('Ẩn mật khẩu')

    await toggle.trigger('click')
    expect(wrapper.get(PASSWORD).attributes('type')).toBe('password')
    expect(wrapper.get<HTMLInputElement>(PASSWORD).element.value).toBe('matkhau123')
    expect(wrapper.get('form').attributes('aria-busy')).toBe('false')
  })

  it('locks the form while sending, ignores a second submit, then reports the simulation', async () => {
    await fillAndSubmit(wrapper, ' lan@congty.vn ', 'matkhau123')

    expect(wrapper.get('form').attributes('aria-busy')).toBe('true')
    expect(wrapper.get(EMAIL).attributes('readonly')).toBeDefined()
    expect(wrapper.get('button[type="submit"]').text()).toBe('Đang đăng nhập…')

    await wrapper.get('form').trigger('submit')
    expect(vi.getTimerCount()).toBe(1)

    await vi.runAllTimersAsync()
    expect(wrapper.get('form').attributes('aria-busy')).toBe('false')
    expect(wrapper.get('[role="status"]').text()).toContain('mô phỏng')
  })
})
