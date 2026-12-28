export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'EventFlow ERP — REST API',
    version: '1.0.0',
    description:
      'Complete Event Management ERP API supporting 8 RBAC roles and all 17 business modules (Clients, Events, Requirements, Budget, Vendors, Quotations, Purchase Orders, Deliveries, Participants & QR, Travel, Local Transport, Accommodation, Tasks, Expenses, Invoices, Payments, Documents, Reports).',
  },
  servers: [{ url: '/api/v1', description: 'API v1' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login and obtain JWT access + refresh tokens',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'superadmin@eventflow.in' },
                  password: { type: 'string', example: 'Password@123' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Authenticated' } },
      },
    },
    '/companies': { get: { tags: ['Companies'], summary: 'List companies/clients', responses: { '200': { description: 'OK' } } } },
    '/events': { get: { tags: ['Events'], summary: 'List events', responses: { '200': { description: 'OK' } } } },
    '/events/{id}': { get: { tags: ['Events'], summary: 'Get event workspace with financial snapshot', responses: { '200': { description: 'OK' } } } },
    '/vendors': { get: { tags: ['Vendors'], summary: 'List vendors with financial balances', responses: { '200': { description: 'OK' } } } },
    '/procurement/quotations': { get: { tags: ['Procurement'], summary: 'List & compare quotations', responses: { '200': { description: 'OK' } } } },
    '/procurement/purchase-orders': { get: { tags: ['Procurement'], summary: 'List purchase orders', responses: { '200': { description: 'OK' } } } },
    '/deliveries': { get: { tags: ['Deliveries'], summary: 'List deliveries & logistics', responses: { '200': { description: 'OK' } } } },
    '/participants': { get: { tags: ['Participants'], summary: 'List global or event participants (PII hidden from vendors)', responses: { '200': { description: 'OK' } } } },
    '/travel/bookings': { get: { tags: ['Travel'], summary: 'List participant travel bookings', responses: { '200': { description: 'OK' } } } },
    '/travel/local-transport': { get: { tags: ['Travel'], summary: 'List local transport assignments', responses: { '200': { description: 'OK' } } } },
    '/travel/accommodations': { get: { tags: ['Travel'], summary: 'List hotel accommodations & shared rooms', responses: { '200': { description: 'OK' } } } },
    '/tasks': { get: { tags: ['Tasks'], summary: 'List event tasks & Kanban items', responses: { '200': { description: 'OK' } } } },
    '/finance/expenses': { get: { tags: ['Finance'], summary: 'List event expenses', responses: { '200': { description: 'OK' } } } },
    '/finance/client-invoices': { get: { tags: ['Finance'], summary: 'List client invoices', responses: { '200': { description: 'OK' } } } },
    '/finance/vendor-invoices': { get: { tags: ['Finance'], summary: 'List vendor invoices', responses: { '200': { description: 'OK' } } } },
    '/documents': { get: { tags: ['Documents'], summary: 'List uploaded documents', responses: { '200': { description: 'OK' } } } },
    '/reports/dashboard': { get: { tags: ['Reports'], summary: 'Role-specific executive dashboard analytics', responses: { '200': { description: 'OK' } } } },
    '/reports/event/{eventId}/answers': { get: { tags: ['Reports'], summary: 'Answer all 18 ERP business questions for an event', responses: { '200': { description: 'OK' } } } },
  },
};
