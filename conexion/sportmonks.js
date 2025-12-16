// Cliente para comunicarse con nuestro servidor proxy
const API_BASE = window.location.origin;

class SportMonksAPI {
    constructor() {
        this.baseURL = API_BASE;
    }

    async getTeamsBySeason(seasonId) {
        try {
            const response = await fetch(`${this.baseURL}/api/teams/${seasonId}`);
            if (!response.ok) throw new Error('Error obteniendo equipos');
            return await response.json();
        } catch (error) {
            console.error('Error en getTeamsBySeason:', error);
            throw error;
        }
    }

    async getTeamDetails(teamId) {
        try {
            const response = await fetch(`${this.baseURL}/api/team/${teamId}`);
            if (!response.ok) throw new Error('Error obteniendo detalles del equipo');
            return await response.json();
        } catch (error) {
            console.error('Error en getTeamDetails:', error);
            throw error;
        }
    }

    async getStandings(seasonId) {
        try {
            const response = await fetch(`${this.baseURL}/api/standings/${seasonId}`);
            if (!response.ok) throw new Error('Error obteniendo tabla de posiciones');
            return await response.json();
        } catch (error) {
            console.error('Error en getStandings:', error);
            throw error;
        }
    }

    async getFixtures(seasonId) {
        try {
            const response = await fetch(`${this.baseURL}/api/fixtures/${seasonId}`);
            if (!response.ok) throw new Error('Error obteniendo partidos');
            return await response.json();
        } catch (error) {
            console.error('Error en getFixtures:', error);
            throw error;
        }
    }

    async getHeadToHead(team1Id, team2Id) {
        try {
            const response = await fetch(`${this.baseURL}/api/h2h/${team1Id}/${team2Id}`);
            if (!response.ok) throw new Error('Error obteniendo enfrentamientos directos');
            return await response.json();
        } catch (error) {
            console.error('Error en getHeadToHead:', error);
            throw error;
        }
    }
}

// Exportar instancia
const sportMonksAPI = new SportMonksAPI();