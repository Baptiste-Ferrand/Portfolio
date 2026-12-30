<script setup lang="ts">
import SkillChip from '@/components/experience/SkillChip.vue'
import { skillGroups } from '@/data/experience.data'
import { stagesUsing } from '@/lib/stages'

const selectedSkill = defineModel<string | null>('skill', { required: true })

const groups = skillGroups.map((group) => ({
  name: group.name,
  skills: group.skills.map((name) => ({ name, stages: stagesUsing(name) })),
}))
</script>

<template>
  <aside class="grid gap-7">
    <div>
      <h2 class="display title-3 text-[1.6rem]">Où ai-je utilisé quoi ?</h2>
      <p class="mt-2 text-muted-foreground">
        Choisissez une compétence, le plan montre les conteneurs où elle a servi.
      </p>
    </div>
    <div v-for="group in groups" :key="group.name" class="grid gap-2.5">
      <h3 class="text-base font-bold">{{ group.name }}</h3>
      <div class="flex flex-wrap gap-2">
        <SkillChip
          v-for="skill in group.skills"
          :key="skill.name"
          :pressed="skill.name === selectedSkill"
          @click="selectedSkill = skill.name === selectedSkill ? null : skill.name"
        >
          {{ skill.name }}
          <span class="crates" aria-hidden="true">
            <i v-for="stage in skill.stages" :key="stage.id" :class="`paint-${stage.domain}`" />
          </span>
        </SkillChip>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.crates {
  display: inline-flex;
  gap: 2px;
}

.crates i {
  width: 11px;
  height: 7px;
  box-shadow: inset 0 0 0 1px rgb(4 20 32 / 0.25);
}
</style>
