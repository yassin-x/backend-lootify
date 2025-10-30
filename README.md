# Lootify E-Commerce

`متجر الالكتروني لمستلزمات الكمبيوتر ( كيبوردات ، لاب ، شاشات ، تجميعات ، ماوس )`

## Features

- تسجيل دخول للعملاء
- ادارة المنتاجات للمسؤول
- اضافة خصومات مرتبطة بي العملاء المميزين والجدد
- ادارة الطلبات ومتابعة الشحن
- تحكم العميل لطلبة

## Roles

- `USER` -> المستخدم عادي لم يشتري بعد
- `PREMIUM` -> مستخدم اشتري من قبل
- `ADMIN` -> مسؤول ادارة المنتاجات والطالبات

## Routes

- BASE `/api/v1`

`AUTH ROUTES`

- `GET` "/profile"
- `POST` "/signup"
- `POST` "/signin"
- `POST` "/verify-email"
- `POST` "/resend-code"
- `POST` "/signout"
- `POST` "/refresh-token"

`Products Routes`

- `GET` "/products"
- `GET` "/products/id"
- `POST` "/products"
- `PUT` "/products/id"
- `DEL` "/products/id"

`Discount Routes`

- `GET` "/discounts"
- `POST` "/discounts"
- `PUT` "/discounts/id"
- `DEL` "/discounts/id"

`Order Routes`

- `GET` "/orders"
- `POST` "/orders"
- `PUT` "/orders/id"

## Enviroments

```js
DATABASE_URL = "";
REDIS_URL = "";

JWT_ACCESS_SECRET = "";
JWT_REFRESH_SECRET = "";

NODEMAILER_AUTH_USER = "";
NODEMAILER_AUTH_PASS = "";

PORT = 4000;
CORS_ORIGIN = "Frontend Link";

CLOUDINARY_CLOUD_NAME = "";
CLOUDINARY_API_KEY = "";
CLOUDINARY_API_SECRET = "";

NODE_ENV = ""; // development | production
```
