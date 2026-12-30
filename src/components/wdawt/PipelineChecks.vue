<script setup lang="ts">
import { wdawt } from '@/data/wdawt.data'

const { rows, source } = wdawt.checks
</script>

<template>
  <div>
    <table class="checks">
      <caption class="sr-only">
        Contrôles lancés à chaque pull request
      </caption>
      <thead>
        <tr>
          <td />
          <th scope="col" class="display title-3">Backend</th>
          <th scope="col" class="display title-3">Frontend</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.name">
          <th scope="row">{{ row.name }}</th>
          <td data-side="Backend" :class="{ 'checks__empty': !row.backend }">{{ row.backend || 'Sans objet' }}</td>
          <td data-side="Frontend">{{ row.frontend }}</td>
        </tr>
      </tbody>
    </table>
    <p class="mt-4 text-muted-foreground">{{ source }}</p>
  </div>
</template>

<style scoped>
.checks {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  text-align: left;
}

.checks thead td,
.checks tbody th {
  width: 24%;
}

.checks thead tr {
  border-bottom: 6px solid var(--foreground);
}

.checks tbody tr {
  border-bottom: 2px solid var(--border);
}

.checks th,
.checks td {
  padding: 18px 28px 18px 0;
  vertical-align: top;
}

.checks thead th {
  padding-bottom: 12px;
}

.checks tbody th {
  font-stretch: 108%;
  font-weight: 750;
}

.checks tbody td {
  text-wrap: pretty;
}

.checks__empty {
  color: var(--muted-foreground);
}

/* Une rangée devient un bloc : le nom du contrôle, puis chaque côté. */
@media (max-width: 820px) {
  .checks thead {
    display: none;
  }

  .checks,
  .checks tbody,
  .checks tbody tr,
  .checks tbody th,
  .checks tbody td {
    display: block;
    width: auto;
  }

  .checks tbody {
    border-top: 6px solid var(--foreground);
  }

  .checks tbody tr {
    padding-block: 18px;
  }

  .checks tbody th,
  .checks tbody td {
    padding: 0;
  }

  .checks tbody td {
    margin-top: 8px;
  }

  .checks tbody td::before {
    content: attr(data-side) ' : ';
    font-weight: 700;
  }

  .checks__empty {
    display: none !important;
  }
}
</style>
