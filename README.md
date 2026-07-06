# Banco Productos Financieros

Aplicación frontend desarrollada en Angular para administrar productos financieros de un banco.

La solución permite listar, buscar, crear, editar y eliminar productos financieros consumiendo una API local provista para la prueba técnica.

---

## Tecnologías utilizadas

- Angular
- TypeScript
- RxJS
- Reactive Forms
- Angular Router
- SCSS
- Karma / Jasmine para pruebas unitarias
- HttpClient para comunicación con API

---

## Funcionalidades implementadas

### F1. Listado de productos financieros

- Consumo del endpoint `GET /bp/products`.
- Visualización de productos en tabla.
- Presentación de logo, nombre, descripción, fecha de liberación y fecha de revisión.
- Skeleton de carga mientras se obtiene la información.
- Estado vacío cuando no existen productos.
- Manejo visual de errores cuando falla la API.

### F2. Búsqueda de productos financieros

- Búsqueda local por `id`, `name` y `description`.
- Uso de `debounceTime` y `distinctUntilChanged` para evitar procesamiento innecesario en cada tecla.

### F3. Cantidad de registros

- Visualización de la cantidad de resultados encontrados.
- Selector de cantidad de registros visibles con opciones:
  - `5`
  - `10`
  - `20`

### F4. Agregar producto

- Formulario de registro de producto financiero.
- Validaciones visuales por campo.
- Validación asíncrona de ID existente mediante API.
- Cálculo automático de fecha de revisión a partir de la fecha de liberación.
- Botón para reiniciar el formulario.
- Creación mediante `POST /bp/products`.

### F5. Editar producto

- Navegación al formulario de edición desde el menú contextual de cada producto.
- Reutilización del formulario de producto.
- Campo `ID` deshabilitado en modo edición.
- Actualización mediante `PUT /bp/products/:id`.

### F6. Eliminar producto

- Menú contextual por cada producto.
- Modal de confirmación antes de eliminar.
- Botón para cancelar la eliminación.
- Botón para confirmar la eliminación.
- Eliminación mediante `DELETE /bp/products/:id`.
- Actualización automática del listado después de eliminar.

---

## Arquitectura del proyecto

La solución usa una estructura basada en features, separando responsabilidades entre capa de dominio, servicios, validadores, páginas y componentes visuales.

```txt
src/app/
  core/
    errors/
      api-error.mapper.ts

    models/
      financial-product.model.ts

    services/
      product-api.service.ts

  shared/
    validators/
      product-form.validators.ts

  features/
    products/
      components/
        delete-product-modal/
        product-actions-menu/
        product-form/
        product-table/

      pages/
        product-form-page/
        product-list-page/
```

---

## Responsabilidad de carpetas

### `core/models`

Contiene los modelos e interfaces principales del dominio.

Ejemplo:

```ts
export interface FinancialProduct {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}
```

### `core/services`

Contiene la comunicación HTTP centralizada.

El servicio principal es:

```txt
ProductApiService
```

Este servicio encapsula los endpoints del backend y evita que las URLs estén dispersas en los componentes.

### `core/errors`

Contiene la lógica de mapeo de errores de API hacia mensajes entendibles para el usuario.

### `shared/validators`

Contiene validadores reutilizables para el formulario de productos.

Validadores principales:

- Fecha de liberación no puede ser menor a la fecha actual.
- Fecha de revisión debe ser exactamente un año posterior a la fecha de liberación.
- ID debe validarse contra el backend para confirmar que no exista.

### `features/products/pages`

Contiene los componentes contenedores de cada pantalla.

- `ProductListPageComponent`
- `ProductFormPageComponent`

### `features/products/components`

Contiene componentes visuales reutilizables.

- `ProductTableComponent`
- `ProductActionsMenuComponent`
- `ProductFormComponent`
- `DeleteProductModalComponent`

---

## Decisiones técnicas

- Se usó arquitectura standalone de Angular para una estructura moderna y simple.
- Se usó Reactive Forms por sus validaciones robustas, control del estado del formulario y facilidad de pruebas.
- No se usaron frameworks de estilos ni librerías de componentes para cumplir la restricción de la prueba.
- Se centralizó el acceso HTTP en `ProductApiService`.
- Se separaron componentes contenedores y componentes visuales para mejorar mantenibilidad.
- Se agregaron skeletons, estados vacíos y mensajes visuales de error.
- Se usó `ChangeDetectionStrategy.OnPush` para mejorar rendimiento.
- Se usó `trackBy` en la tabla para evitar renderizados innecesarios.
- Se agregaron pruebas unitarias para servicios, validadores, componentes y páginas.
- Se configuró proxy de Angular para consumir la API local sin modificar el backend.

---

## Requisitos previos

Antes de ejecutar el frontend, se necesita tener instalado:

- Node.js
- npm
- Angular CLI compatible con el proyecto
- Backend local de la prueba corriendo en `http://localhost:3002`

---

## Levantar backend local

Desde la carpeta del backend entregado en la prueba técnica:

```bash
npm install
npm run start:dev
```

El backend debe quedar disponible en:

```txt
http://localhost:3002
```

---

## Levantar frontend

Desde la raíz del proyecto frontend:

```bash
npm install
npm start
```

La aplicación queda disponible en:

```txt
http://localhost:4200/products
```

---

## Proxy de desarrollo

El frontend usa `proxy.conf.json` para redirigir las peticiones `/bp` hacia el backend local.

```json
{
  "/bp": {
    "target": "http://localhost:3002",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

Esto permite consumir la API usando rutas relativas como:

```txt
/bp/products
```

---

## Rutas principales

```txt
/products
/products/new
/products/:id/edit
```

### `/products`

Pantalla principal con:

- Listado de productos.
- Búsqueda.
- Selector de cantidad de registros.
- Menú contextual por producto.
- Modal de eliminación.

### `/products/new`

Pantalla de creación de producto financiero.

### `/products/:id/edit`

Pantalla de edición de producto financiero.

---

## Endpoints consumidos

```txt
GET    /bp/products
POST   /bp/products
GET    /bp/products/:id
PUT    /bp/products/:id
DELETE /bp/products/:id
GET    /bp/products/verification/:id
```

---

## Validaciones del formulario

### ID

- Requerido.
- Mínimo 3 caracteres.
- Máximo 10 caracteres.
- Debe ser único.
- Se valida contra el endpoint:

```txt
GET /bp/products/verification/:id
```

### Nombre

- Requerido.
- Mínimo 6 caracteres según validación real del backend local.
- Máximo 100 caracteres.

### Descripción

- Requerido.
- Mínimo 10 caracteres.
- Máximo 200 caracteres.

### Logo

- Requerido.

### Fecha de liberación

- Requerida.
- Debe ser igual o mayor a la fecha actual.

### Fecha de revisión

- Requerida.
- Debe ser exactamente un año posterior a la fecha de liberación.
- Se calcula automáticamente para evitar inconsistencias.

---

## Manejo de errores

La aplicación maneja errores en tres niveles:

### Errores de formulario

Cada campo muestra visualmente su estado de error.

Ejemplos:

- Campo requerido.
- Longitud mínima.
- Longitud máxima.
- ID existente.
- Fecha inválida.

### Errores de API

Se muestran mensajes visuales cuando ocurre un error al:

- Cargar productos.
- Crear producto.
- Editar producto.
- Eliminar producto.
- Validar ID.

### Estados vacíos

Se muestra un mensaje cuando:

- No existen productos registrados.
- No existen resultados para la búsqueda ingresada.

---

## Pruebas unitarias

Para ejecutar pruebas unitarias con coverage:

```bash
npm run test:coverage
```

Resultado obtenido:

```txt
TOTAL: 71 SUCCESS

Statements: 89.32%
Branches:   75.29%
Functions:  90.12%
Lines:      89.28%
```

La cobertura supera el mínimo requerido de 70%.

---

## Build de producción

Para generar el build de producción:

```bash
npm run build
```

---

## Scripts principales

```json
{
  "start": "ng serve --proxy-config proxy.conf.json",
  "test:coverage": "ng test --watch=false --code-coverage --browsers=ChromeHeadless"
}
```

---

## Consideraciones

- El backend entregado en la prueba funciona de manera local.
- Los datos pueden perderse al reiniciar el backend, dependiendo de su implementación.
- El frontend no modifica el backend.
- El proxy se usa únicamente para desarrollo local.
- La fecha de revisión se calcula automáticamente como un año posterior a la fecha de liberación.
- No se usaron frameworks de estilos ni componentes prefabricados.
- La solución fue estructurada para ser mantenible, testeable y fácil de defender en entrevista técnica.

---

## Criterios cubiertos de la prueba

- Listado de productos financieros.
- Búsqueda de productos financieros.
- Cantidad de registros visibles.
- Creación de productos.
- Edición de productos.
- Eliminación con modal de confirmación.
- Validaciones visuales por campo.
- Manejo visual de errores.
- Pruebas unitarias.
- Coverage superior al 70%.
- Maquetación propia sin frameworks de estilos o componentes.
- Uso de buenas prácticas, separación de responsabilidades y clean code.
