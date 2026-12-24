import api from "./axios";

export const getTickets = (params) => api.get("/tickets", { params }).then((r) => r.data);
export const createTicket = (body) => api.post("/tickets", body).then((r) => r.data);