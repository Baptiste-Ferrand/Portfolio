<template>
  <!-- Bas de démonstration : les commandes, puis ce qui vient de se passer. -->
  <div class="status actions"><slot /></div>
</template>

<style scoped>
.status {
  align-content: flex-start;
  min-height: 76px;
  margin-top: 28px;
  padding-top: 18px;
  border-top: 2px solid var(--border);
}
</style>
