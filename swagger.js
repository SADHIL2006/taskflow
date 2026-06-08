const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "TaskFlow API",
      version: "1.0.0",
      description: "REST API with JWT Auth, RBAC, and MongoDB",
    },
    servers: [{ url: "/api/v1" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    tags: [
      { name: "Auth", description: "Register, login, logout" },
      { name: "Tasks", description: "Task CRUD (authenticated)" },
      { name: "Users", description: "User management (admin only)" },
    ],
    paths: {
      "/auth/register": {
        post: {
          tags: ["Auth"], summary: "Register a new user",
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["name","email","password"], properties: { name: { type: "string", example: "Alice" }, email: { type: "string", example: "alice@example.com" }, password: { type: "string", example: "SecurePass1" } } } } } },
          responses: { "201": { description: "Registered" }, "409": { description: "Email taken" } },
        },
      },
      "/auth/login": {
        post: {
          tags: ["Auth"], summary: "Login and get JWT",
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["email","password"], properties: { email: { type: "string", example: "admin@taskflow.dev" }, password: { type: "string", example: "Admin@1234" } } } } } },
          responses: { "200": { description: "Login successful" }, "401": { description: "Invalid credentials" } },
        },
      },
      "/auth/logout": { post: { tags: ["Auth"], summary: "Logout", security: [{ bearerAuth: [] }], responses: { "200": { description: "Logged out" } } } },
      "/auth/me": { get: { tags: ["Auth"], summary: "Current user", security: [{ bearerAuth: [] }], responses: { "200": { description: "User data" } } } },
      "/tasks": {
        get: {
          tags: ["Tasks"], summary: "List tasks (paginated)", security: [{ bearerAuth: [] }],
          parameters: [
            { in: "query", name: "page", schema: { type: "integer", default: 1 } },
            { in: "query", name: "limit", schema: { type: "integer", default: 10 } },
            { in: "query", name: "status", schema: { type: "string", enum: ["todo","in-progress","done"] } },
            { in: "query", name: "priority", schema: { type: "string", enum: ["low","medium","high"] } },
            { in: "query", name: "sortOrder", schema: { type: "string", enum: ["asc","desc"], default: "desc" } },
          ],
          responses: { "200": { description: "Paginated tasks" } },
        },
        post: {
          tags: ["Tasks"], summary: "Create a task", security: [{ bearerAuth: [] }],
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["title"], properties: { title: { type: "string" }, description: { type: "string" }, status: { type: "string", enum: ["todo","in-progress","done"] }, priority: { type: "string", enum: ["low","medium","high"] }, dueDate: { type: "string", example: "2025-12-31" } } } } } },
          responses: { "201": { description: "Task created" } },
        },
      },
      "/tasks/stats": { get: { tags: ["Tasks"], summary: "Task stats", security: [{ bearerAuth: [] }], responses: { "200": { description: "Stats" } } } },
      "/tasks/{id}": {
        get: { tags: ["Tasks"], summary: "Get task", security: [{ bearerAuth: [] }], parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }], responses: { "200": { description: "Task" }, "404": { description: "Not found" } } },
        patch: { tags: ["Tasks"], summary: "Update task", security: [{ bearerAuth: [] }], parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }], requestBody: { content: { "application/json": { schema: { type: "object", properties: { title: { type: "string" }, status: { type: "string" }, priority: { type: "string" }, dueDate: { type: "string" } } } } } }, responses: { "200": { description: "Updated" } } },
        delete: { tags: ["Tasks"], summary: "Delete task", security: [{ bearerAuth: [] }], parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }], responses: { "200": { description: "Deleted" } } },
      },
      "/users": { get: { tags: ["Users"], summary: "List all users (admin)", security: [{ bearerAuth: [] }], responses: { "200": { description: "User list" }, "403": { description: "Forbidden" } } } },
      "/users/{id}/role": {
        patch: {
          tags: ["Users"], summary: "Update user role (admin)", security: [{ bearerAuth: [] }],
          parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }],
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["role"], properties: { role: { type: "string", enum: ["user","admin"] } } } } } },
          responses: { "200": { description: "Role updated" } },
        },
      },
      "/users/{id}/deactivate": {
        patch: { tags: ["Users"], summary: "Deactivate user (admin)", security: [{ bearerAuth: [] }], parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }], responses: { "200": { description: "Deactivated" } } },
      },
      "/users/{id}": {
        delete: { tags: ["Users"], summary: "Delete user + tasks (admin)", security: [{ bearerAuth: [] }], parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }], responses: { "200": { description: "Deleted" } } },
      },
    },
  },
  apis: [],
};

module.exports = swaggerJsdoc(options);
