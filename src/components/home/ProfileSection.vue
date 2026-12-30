<script setup lang="ts">
import portrait from '@/assets/portrait.webp'
import { profile } from '@/data/profile.data'
</script>

<template>
  <section class="wrap py-[76px] min-[821px]:py-[120px]">
    <div class="heading">
      <img :src="portrait" :alt="profile.name" width="365" height="372" class="heading__portrait" />
      <h2 class="display title-2 heading__title">Je code depuis mes 13 ans</h2>
    </div>
    <div class="bio">
      <p v-for="paragraph in profile.bio" :key="paragraph">{{ paragraph }}</p>
    </div>
  </section>
</template>

<style scoped>
.heading {
  display: flex;
  align-items: flex-end;
  gap: 36px;
  border-bottom: 6px solid var(--foreground);
}

.heading__portrait {
  flex: none;
  width: 226px;
}

.heading__title {
  padding-bottom: 30px;
}

.bio {
  columns: 2;
  column-gap: 72px;
  margin-top: 40px;
}

.bio p {
  margin-bottom: 18px;
  break-inside: avoid;
  text-wrap: pretty;
}

@media (max-width: 820px) {
  .heading {
    gap: 16px;
  }

  .heading__portrait {
    width: 136px;
  }

  .heading__title {
    padding-bottom: 16px;
  }

  .bio {
    columns: 1;
    margin-top: 26px;
  }
}
</style>
