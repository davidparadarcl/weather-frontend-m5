class WeatherApp {
    constructor() {
        this.lugares = [];
    }

    async cargarDatos() {
        try {
            const datos = await Promise.all(
                ciudades.map((ciudad) => this.obtenerClima(ciudad)),
            );

            this.lugares = datos;

            this.renderHome();
            this.renderDetail();
        } catch (error) {
            console.error(error);
            this.mostrarError();
        }
    }

    async obtenerClima(ciudad) {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${ciudad.latitude}&longitude=${ciudad.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=America%2FSantiago`;

        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error("Error al consultar la API Open-Meteo");
        }

        const datos = await respuesta.json();

        return {
            id: ciudad.id,
            nombre: ciudad.nombre,
            imagen: ciudad.imagen,
            tempActual: Math.round(datos.current.temperature_2m),
            humedad: datos.current.relative_humidity_2m,
            viento: Math.round(datos.current.wind_speed_10m),
            estadoActual: this.obtenerEstado(datos.current.weather_code),
            pronosticoSemanal: this.formatearPronostico(datos.daily),
        };
    }

    obtenerEstado(codigo) {
        if (codigo === 0) return "Soleado";

        if ([1, 2, 3].includes(codigo)) return "Parcial";

        if ([45, 48].includes(codigo)) return "Neblina";

        if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(codigo)) {
            return "Lluvioso";
        }

        if ([71, 73, 75, 77].includes(codigo)) return "Nevado";

        if ([95, 96, 99].includes(codigo)) return "Tormenta";

        return "Variable";
    }

    formatearPronostico(daily) {
        const dias = [
            "Domingo",
            "Lunes",
            "Martes",
            "Miércoles",
            "Jueves",
            "Viernes",
            "Sábado",
        ];

        return daily.time.map((fecha, index) => {
            const fechaObj = new Date(fecha + "T00:00:00");

            return {
                dia: dias[fechaObj.getDay()],
                min: Math.round(daily.temperature_2m_min[index]),
                max: Math.round(daily.temperature_2m_max[index]),
                estado: this.obtenerEstado(daily.weather_code[index]),
            };
        });
    }

    mostrarError() {
        const container = document.getElementById("cities-container");

        if (!container) return;

        container.textContent = "";

        const alerta = document.createElement("div");
        alerta.classList.add("alert", "alert-danger");
        alerta.textContent =
            "Error al cargar los datos climáticos desde la API Open-Meteo.";

        container.appendChild(alerta);
    }

    renderHome() {
        const container = document.getElementById("cities-container");

        if (!container) return;

        container.textContent = "";

        this.lugares.forEach((lugar) => {
            const article = document.createElement("article");
            article.classList.add("col-12", "col-md-6", "col-lg-4", "mb-4");

            const card = document.createElement("div");
            card.classList.add("place-card");

            const image = document.createElement("img");
            image.src = `assets/img/${lugar.imagen}`;
            image.alt = lugar.nombre;
            image.classList.add("place-card__image");

            const title = document.createElement("h2");
            title.classList.add("place-card__name");
            title.textContent = lugar.nombre;

            const temp = document.createElement("p");
            temp.classList.add("place-card__temp");
            temp.textContent = `${lugar.tempActual}°C`;

            const badge = document.createElement("span");
            badge.classList.add("badge", "bg-primary");
            badge.textContent = lugar.estadoActual;

            const button = document.createElement("button");
            button.classList.add(
                "btn",
                "btn-primary",
                "weather-button",
                "mt-4",
            );
            button.textContent = "Ver detalle";

            button.addEventListener("click", () => {
                this.goDetail(lugar.id);
            });

            card.appendChild(image);
            card.appendChild(title);
            card.appendChild(temp);
            card.appendChild(badge);
            card.appendChild(button);

            article.appendChild(card);
            container.appendChild(article);
        });
    }

    goDetail(id) {
        localStorage.setItem("cityId", id);
        window.location.href = "detail.html";
    }

    buscarLugar(id) {
        return this.lugares.find((lugar) => lugar.id === Number(id));
    }

    calcularEstadisticas(pronostico) {
        let minima = pronostico[0].min;
        let maxima = pronostico[0].max;
        let suma = 0;

        for (let i = 0; i < pronostico.length; i++) {
            if (pronostico[i].min < minima) {
                minima = pronostico[i].min;
            }

            if (pronostico[i].max > maxima) {
                maxima = pronostico[i].max;
            }

            suma += pronostico[i].max;
        }

        const promedio = Math.round(suma / pronostico.length);

        return {
            minima,
            maxima,
            promedio,
        };
    }

    generarAlerta(lugar) {
        if (lugar.tempActual >= 30) {
            return "🔥 Alerta de calor";
        }

        if (lugar.estadoActual === "Lluvioso") {
            return "🌧️ Posibles lluvias";
        }

        if (lugar.viento >= 20) {
            return "💨 Vientos fuertes";
        }

        return "✅ Clima estable";
    }

    crearItemLista(texto) {
        const item = document.createElement("li");
        item.classList.add("list-group-item");
        item.textContent = texto;

        return item;
    }

    renderDetail() {
        const detailContainer = document.getElementById("city-detail");

        if (!detailContainer) return;

        const id = localStorage.getItem("cityId");
        const lugar = this.buscarLugar(id);

        if (!lugar) return;

        const estadisticas = this.calcularEstadisticas(lugar.pronosticoSemanal);
        const alertaTexto = this.generarAlerta(lugar);

        detailContainer.textContent = "";

        const article = document.createElement("article");
        article.classList.add("weather-detail");

        const title = document.createElement("h2");
        title.classList.add("mb-4");
        title.textContent = lugar.nombre;

        const alerta = document.createElement("div");
        alerta.classList.add("alert", "alert-warning");
        alerta.textContent = alertaTexto;

        const image = document.createElement("img");
        image.src = `assets/img/${lugar.imagen}`;
        image.alt = lugar.nombre;
        image.classList.add("place-card__image", "mb-4");

        const listaDatos = document.createElement("ul");
        listaDatos.classList.add("list-group", "list-group-flush", "mb-4");

        listaDatos.appendChild(
            this.crearItemLista(`Temperatura actual: ${lugar.tempActual}°C`),
        );

        listaDatos.appendChild(
            this.crearItemLista(`Estado actual: ${lugar.estadoActual}`),
        );

        listaDatos.appendChild(
            this.crearItemLista(`Humedad: ${lugar.humedad}%`),
        );

        listaDatos.appendChild(
            this.crearItemLista(`Viento: ${lugar.viento} km/h`),
        );

        const statsSection = document.createElement("section");
        statsSection.classList.add("weather-detail__stats");

        const statsTitle = document.createElement("h3");
        statsTitle.textContent = "Estadísticas de la semana";

        const statsList = document.createElement("ul");
        statsList.classList.add("list-group", "list-group-flush");

        statsList.appendChild(
            this.crearItemLista(`Temperatura mínima: ${estadisticas.minima}°C`),
        );

        statsList.appendChild(
            this.crearItemLista(`Temperatura máxima: ${estadisticas.maxima}°C`),
        );

        statsList.appendChild(
            this.crearItemLista(`Promedio semanal: ${estadisticas.promedio}°C`),
        );

        statsSection.appendChild(statsTitle);
        statsSection.appendChild(statsList);

        article.appendChild(title);
        article.appendChild(alerta);
        article.appendChild(image);
        article.appendChild(listaDatos);
        article.appendChild(statsSection);

        detailContainer.appendChild(article);

        this.renderForecast(lugar.pronosticoSemanal);
    }

    renderForecast(pronostico) {
        const forecastContainer = document.getElementById("forecast");

        if (!forecastContainer) return;

        forecastContainer.textContent = "";

        pronostico.forEach((dia) => {
            const column = document.createElement("div");
            column.classList.add("col-12", "col-md-6", "col-lg-3", "mb-4");

            const card = document.createElement("div");
            card.classList.add("place-card", "text-center");

            const title = document.createElement("h3");
            title.classList.add("place-card__name");
            title.textContent = dia.dia;

            const min = document.createElement("p");
            min.textContent = `Mín: ${dia.min}°C`;

            const max = document.createElement("p");
            max.textContent = `Máx: ${dia.max}°C`;

            const badge = document.createElement("span");
            badge.classList.add("badge", "bg-primary");
            badge.textContent = dia.estado;

            card.appendChild(title);
            card.appendChild(min);
            card.appendChild(max);
            card.appendChild(badge);

            column.appendChild(card);
            forecastContainer.appendChild(column);
        });
    }
}

const weatherApp = new WeatherApp();

weatherApp.cargarDatos();
