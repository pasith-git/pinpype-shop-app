const apiBaseUrl =
  process.env.NODE_ENV === "production"
    ? "http://10.1.18.148:8080/billweb/v1"
    : "http://localhost:8099/v1";

const apiBpFileUploadUrl = "http://10.0.2.184:8080";
const apiReconcileUrl = "http://10.0.2.187:8080";
const apiTelecomUrl = "http://10.0.2.251:8080";

const apiPath = {
  user: {
    getAll: "/users",
    getBpTeam: "/users/bp-team",
    createOne: "/users",
    updateOne: "/users",
    selector: "/users/selectors",
    bcelHrmSelector: "/users/bcel-hrm/selectors",
    delete: "/users",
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
    read: "/files/read-images",
    upload: "/images/upload",
    delete: "/images",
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
  auth: {
    resetPassword: "/auth/reset-password",
    checkpoint: "/auth/checkpoint",
    bcelHrmLogin: "/auth/bcel-hrm/login",
    login: "/auth/login",
    loginIbs: "/auth/login/ibs",
    logout: "/auth/logout",
    register: "/auth/register",
    refreshToken: "/auth/refresh",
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
    getAll: "/reports",
    overall: "/reports/overall",
    userLoan: "/reports/user-loans",
    userCount: "/reports/user-count",
  },
  features: {
    approved: "/features/approve-loan",
    send: "/features/send-loan",
  },
};

export { apiBaseUrl, apiBpFileUploadUrl, apiPath, apiReconcileUrl, apiTelecomUrl };
