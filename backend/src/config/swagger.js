const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'JobShield AI — Fake Job Detection REST API',
      version: '1.0.0',
      description:
        'REST API documentation for the AI-Based Fake Job Detection System. Provides JWT authentication, role-based access control, job posting analysis via the Python ML microservice, analysis history, suspicious job reporting, and admin analytics.',
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
