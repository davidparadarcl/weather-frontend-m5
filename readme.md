## Descripción de la aplicación

Weather Chile App es una aplicación frontend de clima desarrollada con HTML5, Bootstrap 5, JavaScript y SASS. La temática de la aplicación está centrada en distintas ciudades y zonas representativas de Chile, mostrando información climática actual y pronósticos semanales.

La aplicación permite visualizar el clima de ciudades como Santiago, Valparaíso, Iquique, Arica, Temuco, Chiloé y Punta Arenas mediante cards dinámicas y vistas de detalle.

## Modelado de datos

La aplicación utiliza un arreglo principal llamado `lugares`, donde cada elemento corresponde a una ciudad o localidad.

Cada lugar contiene información como:

- Nombre
- Imagen
- Temperatura actual
- Estado climático actual
- Humedad
- Viento
- Pronóstico semanal

El pronóstico semanal se modela mediante un arreglo de objetos, donde cada objeto representa un día de la semana con:

- Día
- Temperatura mínima
- Temperatura máxima
- Estado climático

Ejemplo:

```javascript
{
  dia: "Lunes",
  min: 18,
  max: 24,
  estado: "Soleado"
}

## Repositorio GitHub

https://github.com/davidparadarcl/weather-frontend-m5.git

```

## Actualización de la aplicación

En esta versión se actualizó la lógica de la app de clima para trabajar con JavaScript moderno.

### Cambios principales

- Se incorporó una clase `WeatherApp` para organizar la lógica principal.
- Los datos climáticos ahora se cargan desde un archivo JSON usando `fetch`.
- Se utiliza `async/await` para manejar la carga de datos.
- Se calculan estadísticas semanales como temperatura mínima, máxima y promedio.
- Se generan alertas climáticas según temperatura, lluvia o viento.

### Datos

Los datos se encuentran en:

```text
assets/js/clima.json
```
