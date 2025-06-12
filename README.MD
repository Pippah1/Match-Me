# Match Me


This project contains a Spring Boot backend and a React frontend.

## 🛠️ Setting Up PostgreSQL with PostGIS in Docker
1. Start the database:
   ```sh
   docker run -d --name postgis -p 5432:5432 \
     -e POSTGRES_USER=postgis \
     -e POSTGRES_PASSWORD=postgis \
     -e POSTGRES_DB=postgis \
     postgis/postgis:17-3.5
   ```
2. Verify the container is running:
   ```sh
   docker ps
   ```
3. Connect to the database:
   ```sh
   docker exec -it postgis psql -U postgis -d postgis
   ```
4. Enable PostGIS:
   ```sql
   CREATE EXTENSION postgis;
   ```

## Running the Application
1. **Backend**
   ```sh
   cd backend
   ./mvnw spring-boot:run
   ```
2. **Frontend**
   ```sh
   cd frontend
   npm install
   npm run dev
   ```

## Password Hashing with SHA-256
User passwords are hashed using SHA-256. The encoder is defined in
`SecurityConfig` as a bean:
```java
@Bean
public PasswordEncoder passwordEncoder() {
    return new SHA256PasswordEncoder();
}
```
The implementation can be found in
`backend/src/main/java/com/pandad/match_me/security/SHA256PasswordEncoder.java`.

### Changing the Algorithm
1. Replace the implementation of `passwordEncoder()` in
   `SecurityConfig.java` with your preferred `PasswordEncoder`.
2. Re-hash any stored passwords to match the new encoder.
