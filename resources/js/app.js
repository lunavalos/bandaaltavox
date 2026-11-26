import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createApp, h } from 'vue';
import { ZiggyVue } from '../../vendor/tightenco/ziggy';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.vue`,
            import.meta.glob('./Pages/**/*.vue'),
        ),
    setup({ el, App, props, plugin }) {
        return createApp({ render: () => h(App, props) })
            .use(plugin)
            .use(ZiggyVue)
            .mount(el);
    },
    progress: {
        color: '#4B5563',
    },
});

// Meta Pixel: PageView en navegaciones SPA (la carga inicial ya la registra el snippet)
// y evento "Contact" en cada clic a un enlace de WhatsApp.
let isFirstNavigation = true;
router.on('navigate', () => {
    if (isFirstNavigation) {
        isFirstNavigation = false;
        return;
    }
    window.fbq?.('track', 'PageView');
    window.dataLayer?.push({ event: 'inertia_page_view', page_path: window.location.pathname });
});

document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
    if (link) {
        window.fbq?.('track', 'Contact', { content_name: 'WhatsApp' });
        window.dataLayer?.push({ event: 'whatsapp_click', link_url: link.href });
    }
});
