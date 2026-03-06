# AutoMarket CRUD + CSV Import

Small Node.js project for managing **users**, **vehicles**, **inventory**, and **transactions** with MySQL.

## Features
- CRUD endpoints for `users`, `vehicles`, `inventory`, and `transactions`
- CSV bulk import that maps data into users, vehicles, inventory, and transactions
- Schema endpoints to create, drop, or clear table data
- Minimal frontend to test actions quickly

## Main API Routes
`GET /health`
`POST /api/schema/create`
`DELETE /api/schema/drop`
`DELETE /api/schema/clear`
`DELETE /api/schema/drop-database`
`POST /api/csv-upload` (multipart/form-data, field: `file`)
`GET /api/users`
`GET /api/users/:id`
`POST /api/users`
`PUT /api/users/:id`
`DELETE /api/users/:id`
`GET /api/vehicles`
`GET /api/vehicles/:id`
`POST /api/vehicles`
`PUT /api/vehicles/:id`
`DELETE /api/vehicles/:id`
`GET /api/inventory`
`GET /api/inventory/:id`
`POST /api/inventory`
`PUT /api/inventory/:id`
`DELETE /api/inventory/:id`
`GET /api/transactions`
`GET /api/transactions/:id`
`POST /api/transactions`
`PUT /api/transactions/:id`
`DELETE /api/transactions/:id`

## CSV Format
Bulk upload supports the Spanish dataset headers used in this project:
`placa,marca,color,estado_vehiculo,kilometraje,nombre_vendedor,telefono_vendedor,nombre_comprador,telefono_comprador,fecha_ingreso,fecha_venta,precio_compra,precio_venta,ganancia,estado_operacion`

## Run
1. Configure `config/.env` with your MySQL credentials.

Example:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Qwe.123*
DB_NAME=db_automarket_pro
```

2. Start the server with `npm run server`.
3. Open `http://localhost:3000`.

## PART 5: MULTER RESEARCH

1. Definition and flow of middleware
Middleware is basically an “intermediary” or a technical stop that makes the request before reaching the final route.

2. Multipart/form-data protocol
This is the standard we use when we need to send files (such as images or documents) through a form.

3. Multer's internal mechanisms
Multer is responsible for understanding this multipart protocol and has two main ways of saving files:
diskStorage: This is the most common method. It saves files directly to a folder on your server or PC.
memoryStorage: Here, files are not saved to a folder, but are temporarily stored in RAM as an object (Buffer).
