const allowedOrigins = [
  'http://localhost:5173',
  'http://172.16.30.73:5173',
  'http://192.168.1.5:5173',
  'https://vicontiel-uncomprehensive-zora.ngrok-free.dev',
  'https://spid-dagsap.vercel.app',
  'https://spid-staging.vercel.app',
  'https://spid-dagsap.com',
  'https://staging.spid-dagsap.com',
  'https://sdee.deeportalz.web.id',
];

/** @type {import('cors').CorsOptions} */
export const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },

  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
};
