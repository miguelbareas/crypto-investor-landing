# Crypto Investor — Landing page

Proyecto freelance: landing de captación para un creador de contenido de
educación financiera (inversión, fiscalidad y Bitcoin), con foco en
conversión hacia sus redes sociales y colaboraciones/afiliados.

**Demo en vivo:** https://proyecto-crypto-investor.netlify.app

## Mi rol

Desarrollo completo del frontend a partir del briefing del cliente
(contenido, imágenes y enlaces de afiliado proporcionados por él).

## Funcionalidades destacadas

- Calculadora de interés compuesto interactiva (sin backend, todo en cliente)
- Gráfico de barras animado año a año con tooltip al pasar el ratón/dedo
- Contadores numéricos animados al entrar en pantalla (patrimonio, seguidores, objetivo)
- Sección de seguimiento de patrimonio, actualizable mes a mes
- Micro-interacciones: tilt 3D en tarjetas, gradiente que sigue al cursor, parallax con GSAP
- Diseño totalmente responsive, pensado para tráfico de redes sociales
- Páginas legales (aviso legal, privacidad, cookies) separadas

## Stack técnico

HTML5, CSS3 y JavaScript vanilla — sin frameworks ni build step. Librerías
externas: GSAP + ScrollTrigger para el parallax del hero.

## Estructura

```
index.html          Página principal
legal.html, privacidad.html, cookies.html   Páginas legales
main.js              Toda la interactividad (nav, calculadora, animaciones)
styles.css
assets/img/          Imágenes del sitio
lib/                 GSAP y ScrollTrigger (vendorizados)
.htaccess            Reglas de caché/compresión para hosting Apache (no aplica en Netlify)
```

## Pendiente

- Completar los datos identificativos del titular en `legal.html`
  (nombre, NIF, domicilio) — quedan marcados como `[PENDIENTE]` hasta que
  el cliente los facilite, requisito legal (LSSI) antes de un lanzamiento
  definitivo con dominio propio.

---
*Nota: el contenido, cifras de patrimonio y enlaces de afiliado pertenecen
al cliente y se muestran aquí únicamente como demostración del trabajo de
desarrollo.*
