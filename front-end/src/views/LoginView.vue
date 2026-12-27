<script setup lang="ts">
import '@/assets/fonts/be-vietnam-pro.css'
import AuroraBackdrop from '@/components/login/AuroraBackdrop.vue'
import LoginCard from '@/components/login/LoginCard.vue'
</script>

<template>
  <div class="login" lang="vi">
    <AuroraBackdrop />
    <main class="main">
      <LoginCard />
    </main>
  </div>
</template>

<style scoped>
.login {
  --field: rgb(4 7 24 / 0.55);
  --ink: #f1f4ff;
  --muted: #bcc6e6;
  --field-line: #8791bb;
  --accent: #56e6bd;
  --accent-deep: #8cf3d5;
  --accent-soft: rgb(86 230 189 / 0.22);
  --on-accent: #04231b;
  --error: #ffa3aa;
  --error-soft: rgb(255 163 170 / 0.25);

  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 2rem 1.25rem;
  /* keeps the backdrop's negative z-index inside this page */
  isolation: isolate;
  color: var(--ink);
  color-scheme: dark;
  font-family: 'Be Vietnam Pro', sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}

.main {
  width: min(100%, 27rem);
}
</style>

<style>
/* lifts the template's centred two-column shell for this page only */
#app:has(> .login) {
  display: block;
  width: 100%;
  max-width: none;
  padding: 0;
}
</style>
