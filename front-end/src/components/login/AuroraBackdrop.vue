<template>
  <div class="aurora" aria-hidden="true">
    <div class="glow violet"></div>
    <div class="glow blue"></div>
    <div class="glow jade"></div>
    <div class="glow teal"></div>
    <div class="glow rose"></div>
  </div>
</template>

<style scoped>
.aurora {
  position: fixed;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(#070b24, #03050f);
}

.glow {
  position: absolute;
  width: 100vmax;
  height: 38vmax;
  background: radial-gradient(closest-side, var(--glow), transparent);
  mix-blend-mode: screen;
  transform: rotate(var(--tilt));
  animation: drift 22s ease-in-out infinite alternate;
}

.violet {
  --glow: #5b35d6;
  --tilt: -24deg;
  --to: -12vmax, 6vmax;

  top: -6vmax;
  right: -38vmax;
  animation-duration: 27s;
}

.blue {
  --glow: #1650b8;
  --tilt: -14deg;
  --to: 10vmax, 5vmax;

  top: -14vmax;
  left: 0;
  animation-duration: 31s;
}

.jade {
  --glow: #14c796;
  --tilt: -28deg;
  --to: 14vmax, -4vmax;

  top: -8vmax;
  left: -46vmax;
}

.teal {
  --glow: #0f8f9c;
  --tilt: -20deg;
  --to: -10vmax, 5vmax;

  top: -20vmax;
  right: -14vmax;
  animation-duration: 25s;
}

.rose {
  --glow: #7d2a78;
  --tilt: -18deg;
  --to: 12vmax, -5vmax;

  bottom: -26vmax;
  left: 14vmax;
  animation-duration: 29s;
}

@keyframes drift {
  to {
    transform: translate(var(--to)) rotate(calc(var(--tilt) + 9deg)) scale(1.15);
  }
}

@media (prefers-reduced-motion: reduce) {
  .glow {
    animation: none;
  }
}
</style>
