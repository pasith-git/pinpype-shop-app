const apiBaseUrl =
  process.env.NODE_ENV === "production"
    ? "http://128.199.225.101:8080/shop/v1"
    : "http://localhost:8091/v1";

const apiCoreUrl =
  process.env.NODE_ENV === "production"
    ? "http://128.199.225.101:8080/shop/v1"
    : "http://localhost:8091/v1";

const apiBpFileUploadUrl = "http://10.0.2.184:8080";
const apiReconcileUrl = "http://10.0.2.187:8080";
const apiTelecomUrl = "http://10.0.2.251:8080";

const apiPath = {
  user: {
    main: "/users",
    getAll: "/users",
    getBpTeam: "/users/bp-team",
    createOne: "/users",
    updateOne: "/users",
    selector: "/users/selectors",
    delete: "/users",
    create: "/users",
    update: "/users",
  },
  role: {
    getAll: "/roles",
    createOne: "/roles",
    updateOne: "/roles",
    selector: "/roles/selectors",
    delete: "/roles",
  },
  guide: {
    getAll: "/guides",
    createOne: "/guides",
    updateOne: "/guides",
    delete: "/guides",
    manageImage: "/guides/manage-images",
  },
  telecomReconcile: {
    getAll: "/telecom-reconciles",
  },
  tokenReconcile: {
    getAll: "/token-reconciles",
    createOne: "/token-reconciles",
    updateOne: "/token-reconciles",
    selector: "/token-reconciles/selectors",
    delete: "/token-reconciles",
  },
  partnerMappedColumn: {
    getAll: "/partner-mapped-columns",
    createOne: "/partner-mapped-columns",
    updateOne: "/partner-mapped-columns",
    selector: "/partner-mapped-columns/selectors",
    delete: "/partner-mapped-columns",
  },

  session: {
    getAll: "/sessions",
    createOne: "/sessions",
    updateOne: "/sessions",
    selector: "/sessions/selectors",
    delete: "/sessions",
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
  telecom: {
    provider: "/api/Options/providers",
    getProviders: "/telecom/providers",
    getRefunded: "/telecom/refunded",
    getPaid: "/telecom/paid",
    download: "/telecom/download-zip",
  },
  country: {
    getAll: "/countries",
    createOne: "/countries",
    updateOne: "/countries",
    selector: "/countries/selectors",
    delete: "/countries",
  },
  menu: {
    getAll: "/menus",
    createOne: "/menus",
    updateOne: "/menus",
    selector: "/menus/selectors",
    delete: "/menus",
  },
  wallet: {
    me: "/my-wallets",
  },
  reconcile: {
    getIncorrectData: "/reconciles/incorrect-data",
    getUploadedFileData: "/reconciles/uploaded-files",
    importFiles: "/reconciles/import-files",
    importComparedFiles: "/reconciles/import-compared-files",
    operateReconcile: "/reconciles/operate",
    compareCurrentReconcile: "/reconciles/compare-current",
    confirmReconcile: "/reconciles/confirm",
    compare: "/reconciles/compare",
    compareTwoFile: "/reconciles/compare-two-files",
    check: "/reconciles/check",
    getTelecomData: "/reconciles/telecom-data",
    getTelecomPendingData: "/reconciles/telecom-pending-data",
    markAsSuccess: "/reconciles/mark-as-success",
    markAsRefund: "/reconciles/mark-as-refund",
    deleteReconcile: "/reconciles",
  },
  image: {
    read: "/images",
    upload: "/images/upload",
    delete: "/images",
  },
  table: {
    getAll: "/tables",
    createOne: "/tables",
    updateOne: "/tables",
    selector: "/tables/selectors",
    delete: "/tables",
  },
  file: {
    read: "/files",
    upload: "/files/upload",
    download: "/files/download",
    delete: "/files",
  },
  modificationDocument: {
    getAll: "/FileUploadApi/fileInfoWithStatus",
    createOne: "/FileUploadApi/upload",
    updateOne: "/FileUploadApi/updateUploadFile",
    selector: "/FileUploadApi/selectors",
    delete: "/FileUploadApi/fileInfoDelete",
    updateSucessAttractFile: "/FileUploadApi/updateSuccessAttractFile",
  },
  contractDocument: {
    getAll: "/FileUploadApi/contractList",
    createOne: "/FileUploadApi",
    updateOne: "/FileUploadApi",
    selector: "/FileUploadApi/selectors",
    delete: "/FileUploadApi",
  },
  providerGroup: {
    getAll: "FileUploadApi/providerGroupList",
  },
  branch: {
    getAll: "FileUploadApi/branchList",
  },
  brand: {
    main: "/product-brands",
  },
  category: {
    main: "/product-categories",
  },
  productType: {
    main: "/product-types",
  },
  baseProduct: {
    main: "/base-products",
  },
  productExtraOption: {
    main: "/product-extra-options",
  },
  productStock: {
    main: "/products",
  },
  size: {
    main: "/product-sizes",
  },
  productGallery: {
    main: "/product-galleries",
  },
  order: {
    main: "/orders",
  },
  shop: {
    main: "/shops",
    create: "/shops/add",
  },
  myShop: {
    main: "/my-shops",
  },
  pricing: {
    main: "/packages",
    buy: "/packages/buy",
    renew: "/packages/renew",
  },
  auth: {
    resetPassword: "/auth/reset-password",
    checkpoint: "/checkpoint",
    login: "/login",
    loginIbs: "/auth/login/ibs",
    logout: "/logout",
    register: "/register",
    refreshToken: "/refresh",
  },
  currency: {
    getAll: "/currencies",
    createOne: "/currencies",
    updateOne: "/currencies",
    selector: "/currencies/selectors",
    delete: "/currencies",
  },
  loanDepartment: {
    getAll: "/loan-departments",
    createOne: "/loan-departments",
    updateOne: "/loan-departments",
    selector: "/loan-departments/selectors",
    delete: "/loan-departments",
  },
  loanProgressType: {
    getAll: "/loan-progress-types",
    createOne: "/loan-progress-types",
    updateOne: "/loan-progress-types",
    selector: "/loan-progress-types/selectors",
    delete: "/loan-progress-types",
  },
  loanType: {
    getAll: "/loan-types",
    createOne: "/loan-types",
    updateOne: "/loan-types",
    selector: "/loan-types/selectors",
    delete: "/loan-types",
  },
  loan: {
    getAll: "/loans",
    createOne: "/loans",
    updateOne: "/loans",
    selector: "/loans/selectors",
    delete: "/loans",
  },
  loanApproval: {
    getAll: "/loan-approvals",
    createOne: "/loan-approvals",
    updateOne: "/loan-approvals",
    selector: "/loan-approvals/selectors",
    delete: "/loan-approvals",
    getAllMyTasks: "/loan-approvals/me",
  },
  report: {
    dashboard: "/dashboard",
    getAll: "/reports",
    overall: "/reports/overall",
    userLoan: "/reports/user-loans",
    userCount: "/reports/user-count",
  },
  features: {
    owShop: "/ow/shops",
    owProduct: "/ow/products",
    myShops: "/my-shops",
    myPackages: "/my-packages",
    approved: "/features/approve-loan",
    send: "/features/send-loan",
    sellProducts: "/sell-products",
    order: "/orders",
    invitingUsers: "/shops/users/add",
    removingUsers: "/shops/users/remove",
    acceptUsers: "/shops/users/accept",
  },
};

export { apiBaseUrl, apiBpFileUploadUrl, apiPath, apiReconcileUrl, apiTelecomUrl, apiCoreUrl };
