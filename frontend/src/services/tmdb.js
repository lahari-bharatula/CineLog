import api from "./api.js";

const tmdb = {
    get: (path) => api.get(`/tmdb${path}`),
};

export default tmdb;
