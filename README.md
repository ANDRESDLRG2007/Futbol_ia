# ⚽ Analizador de Apuestas de Fútbol

Sistema inteligente de análisis de estadísticas de fútbol para ayudar en decisiones de apuestas deportivas, utilizando datos en tiempo real de SportMonks API.

## 🚀 Características

- ✅ Análisis de equipos de La Liga, Premier League y Liga Colombiana
- ✅ Estadísticas en tiempo real desde SportMonks API
- ✅ Análisis de rendimiento local vs visitante
- ✅ Predicción de goles (Over/Under)
- ✅ Sugerencias de apuestas basadas en datos
- ✅ Interfaz moderna y responsive

## 📋 Requisitos

- Node.js 14 o superior
- Cuenta en SportMonks (API Key gratuita)

## 🔧 Instalación

1. Clona el repositorio o descarga los archivos

2. Instala las dependencias:
```bash
npm install
```

3. Configura tu API Key en `server.js`:
```javascript
const API_KEY = 'TU_API_KEY_AQUI';
```

4. Inicia el servidor:
```bash
npm start
```

5. Abre tu navegador en:
```
http://localhost:3000
```

## 📁 Estructura del Proyecto
```
Futbol_ia/
├── componentes/
│   └── app.js              # Lógica principal del frontend
├── conexion/
│   └── sportmonks.js       # Cliente API de SportMonks
├── index.html              # Interface de usuario
├── styles.css              # Estilos
├── server.js               # Servidor Express (proxy API)
├── package.json
└── README.md
```

## 🎯 Uso

1. **Selecciona una liga** (La Liga, Premier League o Liga Colombiana)
2. **Espera** a que se carguen los equipos
3. **Selecciona el equipo local** usando el buscador o dropdown
4. **Selecciona el equipo visitante**
5. **Haz clic en "Analizar Partido"**
6. **Revisa** las estadísticas y recomendaciones

## 📊 Análisis Proporcionados

- **Estadísticas Generales**: Victorias, empates, derrotas, goles
- **Rendimiento Local/Visitante**: Desempeño específico por sede
- **Forma Reciente**: Últimos 5 partidos
- **Análisis de Goles**: Promedio y predicción Over/Under
- **Sugerencias de Apuestas**: Recomendaciones con nivel de confianza

## ⚠️ Disclaimer

Este sistema proporciona análisis basados en estadísticas históricas. No garantiza resultados y debe usarse únicamente como herramienta de referencia. **Apuesta con responsabilidad.**

## 🔐 Seguridad

- La API Key está protegida en el servidor
- No se expone en el cliente
- CORS configurado para seguridad

## 🛠️ Desarrollo

Para modo desarrollo con auto-reload:
```bash
npm run dev
```

## 📝 Notas

- Los IDs de las temporadas pueden cambiar cada año
- Actualiza los IDs en `componentes/app.js` según sea necesario
- Consulta la documentación de SportMonks para más endpoints

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor, abre un issue primero para discutir los cambios propuestos.

## 📄 Licencia

ISC