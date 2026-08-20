const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://172.16.30.238:5173',
  'https://vicontiel-uncomprehensive-zora.ngrok-free.dev', //Tunneling Ngrok
  'https://s4cxvj4g-5173.asse.devtunnels.ms', //Tunneling Dev Tunnels Frontend
  'https://s4cxvj4g-3000.asse.devtunnels.ms', //Tunneling Dev Tunnels Backend
  'https://spid-dagsap.vercel.app', // Vercel Deployment
  'https://spid-staging.vercel.app', // Vercel Deployment (Staging / Testing Domain)
  'https://spid-dagsap.com', // Hosting
  'https://staging.spid-dagsap.com', // Hosting (Staging / Testing Domain)
  'https://sdee.deeportalz.web.id', // Hosting Pak Dani
];
 
export const corsOptions = {
  origin: (origin, callback) => {
    /**
     * Allow request without origin.
     * Example: Postman, mobile app, server-to-server request.
     */
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },

  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
};
