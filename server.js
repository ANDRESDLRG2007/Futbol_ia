const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Tu API Key de SportMonks
const API_KEY = 'ND0GduM4hGUm1RKKWXszBYGI9UAfyp5NM5TzrI7tfpW0UNODelHty09NxqIr';
const BASE_URL = 'https://api.sportmonks.com/v3/football';

// IDs de las ligas
const LEAGUE_IDS = {
    laliga: 564,      // La Liga España
    premier: 8,       // Premier League
    colombia: 384     // Liga Colombiana
};

// Fallback de seasonId por liga (opción B)
const SEASON_FALLBACK = {
    laliga: 19685,   // fallback season id (puedes cambiar si tienes uno válido)
    premier: 19735,
    colombia: 19761
};

// Fallback de equipos por liga (opción 2)
const TEAMS_FALLBACK = {
    laliga: [
        { id: 10001, name: 'Real Madrid' },
        { id: 10002, name: 'FC Barcelona' },
        { id: 10003, name: 'Atletico Madrid' },
        { id: 10004, name: 'Sevilla FC' },
        { id: 10005, name: 'Real Sociedad' },
        { id: 10006, name: 'Real Betis' },
        { id: 10007, name: 'Valencia CF' },
        { id: 10008, name: 'Villarreal CF' }
    ],
    premier: [
        { id: 20001, name: 'Manchester City' },
        { id: 20002, name: 'Liverpool' },
        { id: 20003, name: 'Manchester United' },
        { id: 20004, name: 'Arsenal' },
        { id: 20005, name: 'Chelsea' },
        { id: 20006, name: 'Tottenham Hotspur' },
        { id: 20007, name: 'Newcastle United' },
        { id: 20008, name: 'Brighton' }
    ],
    colombia: [
        { id: 30001, name: 'Atlético Nacional' },
        { id: 30002, name: 'Millonarios' },
        { id: 30003, name: 'América de Cali' },
        { id: 30004, name: 'Junior' },
        { id: 30005, name: 'Independiente Medellín' },
        { id: 30006, name: 'Once Caldas' },
        { id: 30007, name: 'Deportes Tolima' },
        { id: 30008, name: 'Deportivo Cali' }
    ]
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Middleware para logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Ruta para servir el HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Ruta de depuración: prueba los endpoints de seasons para una liga y muestra cuál responde
app.get('/api/debug/seasons/:leagueKey', async (req, res) => {
    try {
        const { leagueKey } = req.params;
        const leagueId = LEAGUE_IDS[leagueKey];
        if (!leagueId) return res.status(400).json({ error: 'Liga no válida' });

        const attemptUrls = [
            `${BASE_URL}/leagues/${leagueId}?api_token=${API_KEY}&include=seasons`,
            `${BASE_URL}/seasons?filter=league_id:${leagueId}&api_token=${API_KEY}&include=league`,
            `${BASE_URL}/leagues/${leagueId}/seasons?api_token=${API_KEY}&include=league`,
            `${BASE_URL}/seasons/leagues/${leagueId}?api_token=${API_KEY}&include=league`
        ];

        const results = [];

        for (const url of attemptUrls) {
            try {
                const r = await fetch(url);
                const txt = await r.text();
                results.push({ url, status: r.status, ok: r.ok, bodySnippet: txt.slice(0, 1000) });
                if (r.ok) {
                    return res.json({ successUrl: url, status: r.status, bodySnippet: txt.slice(0, 500) });
                }
            } catch (err) {
                results.push({ url, error: err.message });
            }
        }

        return res.status(500).json({ error: 'Todos los intentos fallaron', results });
    } catch (error) {
        console.error('❌ Error en debug route:', error);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint para obtener equipos por LIGA (no por temporada)
app.get('/api/teams/league/:leagueKey', async (req, res) => {
    try {
        const { leagueKey } = req.params;
        const leagueId = LEAGUE_IDS[leagueKey];
        
        if (!leagueId) {
            return res.status(400).json({ error: 'Liga no válida' });
        }
        
        // Obtener todas las temporadas y filtrar por league_id (la API pública no ofrece seasons por liga)
        console.log('🔍 Obteniendo todas las seasons para filtrar por league id...');
        let seasonsResponse = null;
        try {
            seasonsResponse = await fetch(`${BASE_URL}/seasons?api_token=${API_KEY}`);
        } catch (err) {
            console.error('❌ Error fetching seasons:', err.message);
            return res.status(500).json({ error: 'Error fetching seasons' });
        }

        if (!seasonsResponse.ok) {
            const errTxt = await seasonsResponse.text().catch(() => 'No body');
            console.error('❌ Error getting seasons:', errTxt);
            return res.status(seasonsResponse.status).json({ error: errTxt });
        }

        let seasonsData = null;
        try {
            seasonsData = await seasonsResponse.json();
        } catch (err) {
            console.error('❌ Error parseando seasons JSON:', err.message);
            return res.status(500).json({ error: 'Error parseando seasons JSON' });
        }

        // Manejar respuestas vacías o mensajes de suscripción
        if (!seasonsData || (!Array.isArray(seasonsData.data) && !Array.isArray(seasonsData.seasons))) {
            const msg = seasonsData && seasonsData.message ? seasonsData.message : 'No se obtuvieron seasons';
            console.error('❌ No se encontraron seasons:', msg);
            return res.status(500).json({ error: msg, raw: seasonsData });
        }

        // Construir array de seasons y filtrar por league_id
        let seasonsArray = (seasonsData.data && Array.isArray(seasonsData.data) ? seasonsData.data.slice() : (Array.isArray(seasonsData.seasons) ? seasonsData.seasons.slice() : []));
        seasonsArray = seasonsArray.filter(s => Number(s.league_id) === Number(leagueId));

        // Buscar temporada actual (is_current) o la más reciente por id
        let currentSeason = null;
        if (seasonsArray.length > 0) {
            currentSeason = seasonsArray.find(s => s.is_current) || seasonsArray.sort((a, b) => (b.id || 0) - (a.id || 0))[0];
        } else {
            console.log('⚠️ No seasons encontradas para esta liga después de filtrar');
        }
        
        let usedFallback = false;
        // Si no hay season encontrada, usar fallback hardcodeado si existe
        if (!currentSeason) {
            const fallbackId = SEASON_FALLBACK[leagueKey];
            if (fallbackId) {
                usedFallback = true;
                currentSeason = { id: fallbackId, name: `Fallback season (hardcoded: ${fallbackId})` };
                console.log(`⚠️ No se encontró temporada; usando fallback seasonId ${fallbackId} para liga ${leagueKey}`);
            } else {
                return res.json({ data: [], message: 'No se encontró temporada para esta liga' });
            }
        }
        
        console.log('✅ Current season found:', currentSeason.id, currentSeason.name, usedFallback ? '(fallback)' : '');
        
        // Ahora obtener los equipos de esa temporada
        const teamsUrl = `${BASE_URL}/teams/seasons/${currentSeason.id}?api_token=${API_KEY}`;
        console.log('🔍 Fetching teams from season:', currentSeason.id);
        
        const teamsResponse = await fetch(teamsUrl);
        if (!teamsResponse.ok) {
            const errorText = await teamsResponse.text();
            console.error('❌ Error getting teams:', errorText);
            return res.status(teamsResponse.status).json({ error: errorText });
        }
        
        let teamsData = await teamsResponse.json();
        console.log('✅ Teams received:', teamsData.data ? teamsData.data.length : 0);

        // Si la API no retornó equipos, usar fallback de equipos si existe
        let teamsFallbackUsed = false;
        if (!teamsData.data || teamsData.data.length === 0) {
            const fallbackTeams = TEAMS_FALLBACK[leagueKey];
            if (fallbackTeams && fallbackTeams.length > 0) {
                teamsData.data = fallbackTeams;
                teamsFallbackUsed = true;
                console.log(`⚠️ Usando equipos fallback para liga ${leagueKey} (${fallbackTeams.length} equipos)`);
            }
        }

        // Agregar el seasonId a la respuesta para usarlo después
        res.json({
            ...teamsData,
            seasonId: currentSeason.id,
            seasonName: currentSeason.name,
            fallbackUsed: usedFallback || false,
            fallbackSeasonId: usedFallback ? SEASON_FALLBACK[leagueKey] : null,
            teamsFallbackUsed,
            teamsFallbackSource: teamsFallbackUsed ? 'local' : null
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ 
            error: error.message,
            stack: error.stack 
        });
    }
});

// Endpoint para obtener datos detallados de un equipo
app.get('/api/team/:teamId', async (req, res) => {
    try {
        const { teamId } = req.params;
        const url = `${BASE_URL}/teams/${teamId}?api_token=${API_KEY}`;
        
        console.log('🔍 Fetching team data from:', url);
        
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ API Error:', errorText);
            return res.status(response.status).json({ 
                error: 'Error desde SportMonks API',
                details: errorText
            });
        }
        
        const data = await response.json();
        console.log('✅ Team data received for ID:', teamId);
        
        res.json(data);
    } catch (error) {
        console.error('❌ Error fetching team data:', error);
        res.status(500).json({ 
            error: error.message 
        });
    }
});

// Endpoint para obtener estadísticas de standings (tabla de posiciones)
app.get('/api/standings/:seasonId', async (req, res) => {
    try {
        const { seasonId } = req.params;
        const url = `${BASE_URL}/standings/seasons/${seasonId}?api_token=${API_KEY}`; // Removed include that caused API error
        
        console.log('🔍 Fetching standings from:', url);
        
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ API Error:', errorText);
            return res.status(response.status).json({ 
                error: 'Error desde SportMonks API',
                details: errorText
            });
        }
        
        const data = await response.json();
        console.log('✅ Standings received');
        
        res.json(data);
    } catch (error) {
        console.error('❌ Error fetching standings:', error);
        res.status(500).json({ 
            error: error.message 
        });
    }
});

// Endpoint para obtener estadísticas de un equipo en una temporada específica
app.get('/api/team/:teamId/season/:seasonId/statistics', async (req, res) => {
    try {
        const { teamId, seasonId } = req.params;
        const url = `${BASE_URL}/teams/${teamId}?api_token=${API_KEY}&include=statistics`;
        
        console.log('🔍 Fetching team statistics:', url);
        
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ API Error:', errorText);
            return res.status(response.status).json({ 
                error: 'Error desde SportMonks API',
                details: errorText
            });
        }
        
        const data = await response.json();
        console.log('✅ Team statistics received');
        
        res.json(data);
    } catch (error) {
        console.error('❌ Error fetching team statistics:', error);
        res.status(500).json({ 
            error: error.message 
        });
    }
});

// Endpoint de prueba
app.get('/api/test', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Servidor funcionando correctamente',
        timestamp: new Date().toISOString(),
        leagues: LEAGUE_IDS
    });
});

// Manejo de errores global
app.use((err, req, res, next) => {
    console.error('❌ Error global:', err);
    res.status(500).json({ 
        error: 'Error interno del servidor',
        message: err.message 
    });
});

app.listen(PORT, () => {
    console.log('═══════════════════════════════════════════');
    console.log('🚀 Servidor iniciado correctamente');
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🔑 API Key configurada: ${API_KEY.substring(0, 10)}...`);
    console.log('📋 Ligas disponibles:', Object.keys(LEAGUE_IDS));
    console.log('───────────────────────────────────────────');
    console.log('💡 Comandos útiles para probar desde la consola:');
    console.log(`  curl -s http://localhost:${PORT}/api/test | jq '.'`);
    console.log(`  curl -s http://localhost:${PORT}/api/debug/seasons/laliga | jq '.'`);
    console.log(`  curl -s http://localhost:${PORT}/api/teams/league/laliga | jq '.'`);
    console.log('───────────────────────────────────────────');
    console.log('⚠️  Recuerda: si editas archivos, reinicia el servidor con `node server.js` o `npm run dev`');
    console.log('═══════════════════════════════════════════');
});