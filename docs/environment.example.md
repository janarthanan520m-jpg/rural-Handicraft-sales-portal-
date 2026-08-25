# Environment Configuration Example

Copy these names into the secure project Secrets configuration for local and production environments. Never commit real values.

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL=mysql://username:password@host:3306/rural_handicraft_sales_portal
JWT_SECRET=replace-with-a-long-random-secret
UPLOAD_MAX_BYTES=5242880
UPLOAD_ALLOWED_TYPES=image/jpeg,image/png,image/webp
UPLOAD_PREFIX=handicraft-uploads
PAYMENT_PROVIDER=
PAYMENT_SECRET_KEY=
```

`DATABASE_URL`, `JWT_SECRET`, and payment credentials are server-only. The browser receives neither credentials nor raw database configuration. Product, artisan, logo, and banner uploads use the configured object-storage adapter; MySQL stores only the returned file key and URL reference.
