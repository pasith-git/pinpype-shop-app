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
  permission: {
    getAll: "/permissions",
    createOne: "/permissions",
    updateOne: "/permissions",
    selector: "/permissions/selectors",
    delete: "/permissions",
  },
  group: {
    getAll: "/groups",
    createOne: "/groups",
    updateOne: "/groups",
    selector: "/groups/selectors",
    delete: "/groups",
  },
  image: {
    read: "/images",
    upload: "/images",
    delete: "/images",
  },
  auth: {
    checkpoint: "/auth/checkpoint",
  },
};

export { apiBaseUrl, apiPath };
