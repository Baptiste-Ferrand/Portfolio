<script setup lang="ts">
import { contact, profile } from '@/data/profile.data'

const year = new Date().getFullYear()
</script>

<template>
  <footer id="contact" class="deep footer">
    <div class="wrap">
      <h2 class="display title-1">Me contacter</h2>
      <div class="footer__grid">
        <div>
          <p class="mb-3 text-muted-foreground">Par email</p>
          <a class="footer__email display" :href="`mailto:${contact.email}`">{{ contact.email }}</a>
        </div>
        <dl class="footer__others">
          <div>
            <dt>Par téléphone</dt>
            <dd><a :href="contact.phoneHref">{{ contact.phone }}</a></dd>
          </div>
          <div>
            <dt>Par message LinkedIn</dt>
            <dd>
              <a :href="contact.linkedin.url" target="_blank" rel="noopener">{{ contact.linkedin.label }}</a>
            </dd>
          </div>
          <div>
            <dt>Sur GitHub</dt>
            <dd>
              <a :href="contact.github.url" target="_blank" rel="noopener">{{ contact.github.label }}</a>
            </dd>
          </div>
        </dl>
      </div>
      <p class="footer__legal">© {{ year }} {{ profile.name }}</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding: 110px 0 40px;
}

.footer__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 56px 80px;
  margin-top: 44px;
}

.footer__email {
  font-size: clamp(1.06rem, 2.15vw, 1.9rem);
  text-decoration: underline 4px var(--primary);
  text-underline-offset: 0.24em;
  overflow-wrap: anywhere;
}

.footer__others {
  display: grid;
  gap: 20px;
}

.footer__others dt {
  color: var(--muted-foreground);
  font-size: 0.95rem;
}

.footer__others a {
  display: inline-block;
  padding: 6px 0;
  font-size: 1.15rem;
  font-weight: 650;
  text-decoration: underline;
  text-underline-offset: 0.25em;
}

.footer__legal {
  margin-top: 96px;
  padding-top: 24px;
  border-top: 2px solid var(--border);
  color: var(--muted-foreground);
  font-size: 0.95rem;
}

@media (max-width: 820px) {
  .footer {
    padding-top: 76px;
  }

  .footer__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
