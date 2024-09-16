const apiBaseUrl = "http://localhost:8082/v1";

const apiPath = {
  user: {
    getAll: "/users",
  },
  auth: {
    checkpoint: "/auth/checkpoint",
  },
};

export { apiBaseUrl, apiPath };
