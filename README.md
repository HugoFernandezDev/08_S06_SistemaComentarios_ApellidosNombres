# Sistema de Comentarios (Angular)

Aplicación web para registrar y consultar comentarios con una interfaz limpia y navegación por páginas para evitar scroll interminable.

## Descripción funcional

La app permite:

1. Registrar comentarios con validación de formulario.
2. Listar comentarios con búsqueda por nombre o contenido.
3. Ordenar por fecha (más recientes o más antiguos).
4. Navegar resultados con paginación (anterior/siguiente).
5. Mostrar mensaje de éxito temporal al guardar un comentario.

## Tecnologías usadas

- Angular 21
- TypeScript
- RxJS
- Formularios reactivos de Angular
- API de ejemplo: `https://jsonplaceholder.typicode.com/comments`

## Requisitos previos

- Node.js 20+ (recomendado)
- npm 10+

## Instalación

```bash
npm install
```

## Ejecución en desarrollo

```bash
npm start
```

La aplicación queda disponible en:

`http://localhost:4200`

## Compilación de producción

```bash
npm run build
```

Los artefactos se generan en la carpeta `dist/`.

## Script de pruebas

```bash
npm run test
```

## Estructura principal

```text
src/
  app/
    comentarios/
      comentarios.component.ts
      comentarios.component.html
      comentarios.component.css
    api.service.ts
    models/
      comment.model.ts
```

## Notas de implementación

- El backend de ejemplo (`JSONPlaceholder`) no persiste realmente los nuevos comentarios; se muestran en la UI de forma local tras el envío.
- La paginación está pensada para mejorar la lectura y reducir la carga visual cuando hay muchos comentarios.
