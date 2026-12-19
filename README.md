# Pepochi · ¿Dónde cenamos hoy?

Una página web mobile-first, elegante y editorial para que tu novia explore opciones de restaurantes, mire fotos con flechas o deslizando, elija sus favoritos y gire una ruleta para decidir dónde ir a comer — con botón final para avisarte por WhatsApp.

## Estructura del proyecto

- `index.html` — Estructura principal de la experiencia (Bienvenida, Explorador, Ruleta y Ganador).
- `styles.css` — Estética *Romántico luminoso / Editorial* (crema cálido, tinta oscura, borgoña y terracota).
- `app.js` — Carrusel táctil y con flechas, selección de favoritos, ruleta High-DPI con sonido sutil y botón de WhatsApp.
- `data/restaurants.js` — **El único archivo que necesitás editar** para cambiar nombres, textos, tu WhatsApp y la lista de restaurantes y fotos.

## Cómo personalizarla

Abrí `data/restaurants.js`:

1. **Textos y WhatsApp (`PEPOCHI_CONFIG`)**:
   - Cambiá `recipientName`, `welcomeTitle` o `welcomeSubtitle` si querés otro mensaje inicial.
   - En `whatsappPhone`, poné tu número con código de país sin `+` ni espacios (por ejemplo `"5491123456789"`). Si lo dejás vacío (`""`), WhatsApp abre la app para que ella elija tu chat directamente.
2. **Restaurantes y fotos (`PEPOCHI_RESTAURANTS`)**:
   - Editá, agregá o quitá objetos de la lista.
   - Para usar fotos propias (por ejemplo sacadas de Instagram o Google Maps), creá una carpeta `fotos/` en la raíz del proyecto, guardalas ahí y poné `"./fotos/nombre-de-tu-foto.jpg"` en el campo `url`.

## Cómo subirla a tu repositorio `Pepochi` en GitHub Pages

1. Desde esta carpeta, inicializá Git y subí los archivos a tu repositorio `Pepochi` (reemplazá `TU_USUARIO` por tu usuario de GitHub):

```bash
git init
git add .
git commit -m "Primera versión de Pepochi"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/Pepochi.git
git push -u origin main
```

2. En GitHub, entrá a tu repositorio **Pepochi → Settings → Pages**.
3. En **Build and deployment → Source**, dejá **Deploy from a branch**.
4. Elegí la rama **`main`** y la carpeta **`/ (root)`**, y tocá **Save**.
5. En 1 o 2 minutos tu página va a estar online en:
   `https://TU_USUARIO.github.io/Pepochi/`

¡Listo para mandarle el link por WhatsApp!
