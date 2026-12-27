<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'

type Field = 'email' | 'password'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD = 8
const FAKE_SEND_MS = 1800

const values = reactive({ email: '', password: '' })
const checked = reactive({ email: false, password: false })
const revealed = ref(false)
const sending = ref(false)
const sent = ref(false)

const emailInput = useTemplateRef('emailInput')
const passwordInput = useTemplateRef('passwordInput')

const problems = computed(() => ({
  email: findEmailProblem(values.email.trim()),
  password: findPasswordProblem(values.password),
}))

const errors = computed(() => ({
  email: checked.email ? problems.value.email : '',
  password: checked.password ? problems.value.password : '',
}))

function findEmailProblem(email: string) {
  if (!email) return 'Nhập email của bạn.'
  if (!EMAIL_PATTERN.test(email)) return 'Email cần có dạng ten@congty.vn.'
  return ''
}

function findPasswordProblem(password: string) {
  if (!password) return 'Nhập mật khẩu.'
  if (password.length < MIN_PASSWORD) return `Mật khẩu cần ít nhất ${MIN_PASSWORD} ký tự.`
  return ''
}

function checkOnBlur(field: Field) {
  if (values[field]) checked[field] = true
}

async function submit() {
  if (sending.value) return

  checked.email = true
  checked.password = true
  if (problems.value.email) return emailInput.value?.focus()
  if (problems.value.password) return passwordInput.value?.focus()

  sent.value = false
  revealed.value = false
  sending.value = true
  // stands in for the login request until a backend exists
  await new Promise((resolve) => setTimeout(resolve, FAKE_SEND_MS))
  sending.value = false
  sent.value = true
}
</script>

<template>
  <form class="form" :aria-busy="sending" novalidate @submit.prevent="submit">
    <h1 class="title">Đăng nhập</h1>
    <p class="intro">Nhập email và mật khẩu để tiếp tục.</p>

    <div class="field">
      <label class="label" for="login-email">Email</label>
      <input
        id="login-email"
        ref="emailInput"
        v-model="values.email"
        class="input"
        type="email"
        name="email"
        autocomplete="username"
        spellcheck="false"
        :readonly="sending"
        :aria-invalid="!!errors.email"
        :aria-describedby="errors.email ? 'login-email-error' : undefined"
        @blur="checkOnBlur('email')"
      />
      <p v-if="errors.email" id="login-email-error" class="error">{{ errors.email }}</p>
    </div>

    <div class="field">
      <label class="label" for="login-password">Mật khẩu</label>
      <div class="password">
        <input
          id="login-password"
          ref="passwordInput"
          v-model="values.password"
          class="input"
          :type="revealed ? 'text' : 'password'"
          name="password"
          autocomplete="current-password"
          autocapitalize="off"
          spellcheck="false"
          :readonly="sending"
          :aria-invalid="!!errors.password"
          :aria-describedby="errors.password ? 'login-password-error' : undefined"
          @blur="checkOnBlur('password')"
        />
        <button
          class="reveal"
          type="button"
          :aria-label="revealed ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
          @click="revealed = !revealed"
        >
          {{ revealed ? 'Ẩn' : 'Hiện' }}
        </button>
      </div>
      <p v-if="errors.password" id="login-password-error" class="error">{{ errors.password }}</p>
    </div>

    <button class="submit" type="submit" :aria-disabled="sending">
      <span v-if="sending" class="spinner"></span>
      {{ sending ? 'Đang đăng nhập…' : 'Đăng nhập' }}
    </button>

    <div role="status">
      <p v-if="sent" class="result">
        Đã gửi (mô phỏng). Chưa có máy chủ nên bạn chưa thực sự đăng nhập.
      </p>
    </div>
  </form>
</template>

<style scoped>
.form {
  padding: clamp(1.75rem, 6vw, 2.75rem);
  border: 1px solid rgb(190 215 255 / 0.18);
  border-radius: 1.75rem;
  background: rgb(9 13 38 / 0.68);
  box-shadow: 0 2rem 5rem -1.5rem rgb(0 0 0 / 0.6);
  backdrop-filter: blur(1.5rem);
}

.title {
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.intro {
  margin: 0.375rem 0 1.75rem;
  color: var(--muted);
  text-wrap: balance;
}

.field {
  margin-bottom: 1.125rem;
}

.label {
  display: block;
  margin-bottom: 0.375rem;
  font-size: 0.9375rem;
  font-weight: 600;
}

.input {
  width: 100%;
  height: 3rem;
  padding: 0 0.875rem;
  border: 1px solid var(--field-line);
  border-radius: 0.75rem;
  background: var(--field);
  color: inherit;
  font: inherit;
  transition: border-color 0.15s;
}

.input:hover {
  border-color: var(--ink);
}

.input[aria-invalid='true'] {
  border-color: var(--error);
}

.input:focus-visible {
  border-color: var(--accent);
  outline: 3px solid var(--accent-soft);
}

.input[aria-invalid='true']:focus-visible {
  border-color: var(--error);
  outline-color: var(--error-soft);
}

.password {
  position: relative;
}

.password .input {
  padding-right: 4.5rem;
}

.reveal {
  position: absolute;
  inset: 0.25rem 0.25rem 0.25rem auto;
  min-width: 3.75rem;
  border: 0;
  border-radius: 0.5rem;
  background: none;
  color: var(--accent);
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
}

.reveal:hover {
  background: var(--accent-soft);
}

.error {
  margin-top: 0.375rem;
  color: var(--error);
  font-size: 0.9375rem;
}

.submit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  width: 100%;
  height: 3rem;
  margin-top: 1.625rem;
  border: 0;
  border-radius: 0.75rem;
  background: var(--accent);
  color: var(--on-accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s;
}

.submit:hover,
.submit[aria-disabled='true'] {
  background: var(--accent-deep);
}

.submit[aria-disabled='true'] {
  cursor: progress;
}

.reveal:focus-visible,
.submit:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.spinner {
  width: 1.125rem;
  height: 1.125rem;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.result {
  margin-top: 1rem;
  color: var(--accent);
  font-size: 0.9375rem;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 4s;
  }
}
</style>
