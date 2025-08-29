import axios from 'axios';

class GameApiService {
  constructor() {
    this.apiUrl = process.env.GAME_API_URL;
    this.apiKey = process.env.GAME_API_KEY;
    this.client = axios.create({
      baseURL: this.apiUrl,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
  }

  async createGameSession(gameData) {
    try {
      const response = await this.client.post('/sessions', {
        gameId: gameData.gameId,
        userId: gameData.userId,
        betAmount: gameData.betAmount,
        currency: gameData.currency || 'BDT'
      });

      return response.data;
    } catch (error) {
      console.error('Game API Error:', error.message);
      throw new Error('Failed to create game session');
    }
  }

  async getGameResult(sessionId) {
    try {
      const response = await this.client.get(`/sessions/${sessionId}/result`);
      return response.data;
    } catch (error) {
      console.error('Game API Error:', error.message);
      throw new Error('Failed to get game result');
    }
  }

  async endGameSession(sessionId) {
    try {
      const response = await this.client.post(`/sessions/${sessionId}/end`);
      return response.data;
    } catch (error) {
      console.error('Game API Error:', error.message);
      throw new Error('Failed to end game session');
    }
  }

  async getAvailableGames() {
    try {
      const response = await this.client.get('/games');
      return response.data;
    } catch (error) {
      console.error('Game API Error:', error.message);
      throw new Error('Failed to fetch available games');
    }
  }

  async validateGameSession(sessionId) {
    try {
      const response = await this.client.get(`/sessions/${sessionId}/validate`);
      return response.data;
    } catch (error) {
      console.error('Game API Error:', error.message);
      return { valid: false };
    }
  }
}

export default new GameApiService();