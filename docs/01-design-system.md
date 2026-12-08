# 01 — Identidad y Design System (PideYa)

> Basado en el sistema de diseño definido en `dulces_ana_design_system.md` y las 3 pantallas base mobile-first (`390px`).

---

## 1. Identidad de Marca

- **Nombre:** PideYa
- **Propuesta:** *"Tu catálogo en minutos, tus pedidos directo a WhatsApp."*
- **Tono de voz:** Cercano, claro y orientado a la acción en español latinoamericano (*"Abierto ahora"*, *"Ver pedido →"*, *"Pedir por WhatsApp"*, *"Copiar enlace"*).

---

## 2. Paleta de Colores

| Token | Hex | Uso principal |
| :--- | :--- | :--- |
| `background` | `#F8FAFC` | Fondo general de la app |
| `surface` | `#FFFFFF` | Tarjetas de producto, header y bottom sheet |
| `surface-subtle` | `#F1F5F9` | Badges de ubicación, fondos de inputs/placeholders |
| `slate-dark` | `#0F172A` | Texto principal y pill de categoría activa |
| `slate-gray` | `#64748B` | Descripciones secundarias e iconos neutros |
| `outline` | `#E2E8F0` | Bordes de `1px` en tarjetas, header y botones secundarios |
| `outline-strong` | `#CBD5E1` | Estado apagado de switches y separadores |
| `emerald-green` | `#10B981` | Indicador de tienda abierta y switches activos |
| `emerald-deep` | `#006C49` | Texto de badges positivos y botón FAB `+ Nuevo producto` |
| `emerald-tint` | `#E5F5E9` | Fondo de badges *Abierto ahora* / *Disponible* |
| `whatsapp-green` | `#16A34A` | Botón principal CTA *"Pedir por WhatsApp"* |
| `danger` | `#BA1A1A` | Texto/icono de eliminar y badge *Agotado* |
| `danger-tint` | `#FFEDEA` | Fondo de badge *Agotado* y hover destructivo |

---

## 3. Tipografía

- **Títulos y precios:** `Plus Jakarta Sans` (weights `600`, `700`, `800`). Todos los precios y contadores usan `tabular-nums`.
- **Cuerpo y etiquetas:** `Inter` (weights `400`, `500`, `600`, `700`).

Escala clave:
- `headline-md`: `20px` / `26px` (`700`) — Nombre de la tienda
- `title-lg`: `18px` / `24px` (`700`) — Títulos de sección / Drawer
- `title-md`: `15px` / `20px` (`600`) — Nombre de producto
- `price-lg`: `16px` / `20px` (`700`) — Precio de producto
- `body-md`: `14px` / `20px` (`400`) — Textos generales
- `body-sm`: `13px` / `18px` (`400`) — Descripción de tienda/producto
- `label-sm`: `12px` / `16px` (`500`) — Badges y chips

---

## 4. Layout, Formas y Movimiento

- **Contenedor móvil:** `max-w-[390px] mx-auto` en vistas móviles (adaptable a escritorio con centrado limpio).
- **Grid de catálogo:** 2 columnas (`grid-cols-2 gap-md`) con padding horizontal `16px` (`lg`).
- **Radios:** `8px` (`sm`), `12px` (`DEFAULT`/`md`), `16px` (`lg` para tarjetas), `9999px` (`full` para pills, badges y FAB).
- **Transiciones:**
  - `tap-feedback`: `120ms ease-out` (botones `+`, pills, switches).
  - `sheet-enter`: `240ms cubic-bezier(0.2, 0, 0, 1)` (apertura del drawer de checkout).
  - `sheet-exit`: `160ms cubic-bezier(0.3, 0, 1, 1)` (cierre del drawer).

---

## 5. Pantallas del MVP

### Pantallas ya diseñadas (referencia HTML)
1. **Catálogo Público (`/[slug]`):**
   - Header con logo circular, nombre de tienda, badge *Abierto ahora / Cerrado*, botón compartir, descripción corta y chip de ubicación/horario.
   - Barra de categorías *sticky* con scroll horizontal (*Todos*, *Postres*, etc.).
   - Grilla de 2 columnas con foto cuadrada, nombre, descripción breve, precio y botón rápido `+` / contador.
   - Barra inferior fija con resumen del carrito (*Ver pedido →*).
2. **Drawer de Checkout (sobre `/[slug]`):**
   - Lista de ítems con controles `- / +` y subtotal.
   - Selector segmentado: *Recoger en tienda* vs *Domicilio*.
   - Formulario: Nombre del cliente, Dirección (condicional si es domicilio) y Notas adicionales.
   - Botón CTA verde `whatsapp-green`: *"Pedir por WhatsApp • $XX.XX"*.
3. **Panel del Dueño (`/admin`):**
   - Top bar con enlace público, botón *Copiar enlace* y acceso *Ver tienda*.
   - Tarjeta con switch *Tienda abierta / cerrada*.
   - Sección de configuración rápida de tienda (nombre, slug, WhatsApp, moneda, logo, horario/dirección).
   - Listado de productos con switch rápido *Disponible / Agotado*, editar y eliminar.
   - Botón flotante (FAB) `+ Nuevo producto`.

### Pantallas adicionales a construir con el mismo sistema visual
4. **Landing Page (`/`):** Hero breve explicando PideYa en 10 segundos, botón *"Crear mi tienda gratis"* (`/login`) y botón *"Ver tienda demo"* (`/demo`).
5. **Login / Registro (`/login`):** Card centrada sobre `#F8FAFC` con tabs *Iniciar sesión* / *Crear cuenta* (correo + contraseña o Google vía Supabase Auth).
