const apiBaseUrl = "http://localhost:8082/v1";

const apiPath = {
  user: {
    getAll: "/users",
    createOne: "/users",
    updateOne: "/users",
    selector: "/selectors",
    delete: "/users",
  },
  role: {
    getAll: "/roles",
    createOne: "/roles",
    updateOne: "/roles",
    selector: "/roles/selectors",
    delete: "/roles",
  },
  auth: {
    checkpoint: "/auth/checkpoint",
  },
};

export { apiBaseUrl, apiPath };
