import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './style.css'

const app = createApp(App)
app.use(router)
// On attend la première page pour ne pas afficher l'en-tête et le pied de page seuls.
router.isReady().finally(() => app.mount('#app'))
