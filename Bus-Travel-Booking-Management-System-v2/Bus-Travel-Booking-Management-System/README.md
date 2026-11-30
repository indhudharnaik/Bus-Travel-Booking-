# Bus Travel Booking Management System

A web-based bus booking application built with Java 17, Spring Boot, Spring Data JPA, MySQL, HTML, Bootstrap, and JavaScript.

## Database setup

Run in MySQL Workbench (keep your existing rows; do not drop the table):

```sql
CREATE DATABASE IF NOT EXISTS bus_booking_db;
USE bus_booking_db;
SHOW TABLES;
SELECT COUNT(*) FROM BusBookings;
```

The application maps to the existing table `BusBookings` and its exact column names (`BookingID`, `PassengerName`, `BusNumber`, `Source`, `Destination`, `TravelDate`, `SeatNumber`, `TicketFare`). Hibernate's physical naming strategy is set to preserve these names.

## Configure and run on Windows (PowerShell)

1. Install JDK 17 or later, Maven, and MySQL 8.
2. Make sure MySQL is running and the `bus_booking_db` database exists.
3. Open this project folder in VS Code or STS.
4. In the VS Code PowerShell terminal, set your MySQL password for this terminal session (do not put it in source control):

   ```powershell
   $env:DB_PASSWORD = Read-Host "Enter your MySQL root password" -AsSecureString | ConvertFrom-SecureString
   ```

   **Note:** Spring Boot expects the actual password string, so the simplest method is:

   ```powershell
   $env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
   ```

   Replace the placeholder locally. Do not share or commit your password.

5. Start the app:

   ```powershell
   mvn clean spring-boot:run
   ```

6. Open `http://localhost:8080/` to view the redesigned dashboard.
7. Use these separate pages:
   - `http://localhost:8080/` — Dashboard
   - `http://localhost:8080/add.html` — Add or edit a booking
   - `http://localhost:8080/bookings.html` — View, edit, and delete bookings
   - `http://localhost:8080/reports.html` — Choose one of the three reports
   - `http://localhost:8080/report-result.html` — Report results (normally opened from the Reports page)
8. The booking list is loaded from `GET /api/v1/bus-bookings`.
9. Test the API directly at `http://localhost:8080/api/v1/bus-bookings`; it should return a JSON array.

## Features

- Add, list, update, and cancel bookings.
- Prevent duplicate seats for the same bus and travel date.
- Search bookings by route, date, and passenger, with results displayed on a separate page.
- Responsive dashboard with three main modules and a teal, sage, and warm-orange colour palette.

## API

Base path: `/api/v1/bus-bookings`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List all bookings |
| POST | `/` | Add a booking |
| GET | `/{id}` | Get one booking |
| PUT | `/{id}` | Update a booking |
| DELETE | `/{id}` | Cancel a booking |
| GET | `/reports/route?source=...&dest=...` | Search by route |
| GET | `/reports/date?travelDate=YYYY-MM-DD` | Search by date |
| GET | `/reports/passenger?passengerName=...` | Search by passenger |
