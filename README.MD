### 🛠️ Setting Up PostgreSQL with PostGIS in Docker
1. Run the following command to start a PostgreSQL container with the PostGIS extension:
   ```sh
   docker run -d --name postgis -p 5432:5432 \
     -e POSTGRES_USER=postgis \
     -e POSTGRES_PASSWORD=postgis \
     -e POSTGRES_DB=postgis \
     postgis/postgis:17-3.5
   ```
2. Verify that the container is running:
   ```sh
   docker ps
   ```
3. Connect to the database using psql or a database management tool:
   ```sh
   docker exec -it postgis psql -U postgis -d postgis
   ```
4. Enable the PostGIS extension:
   ```sql
   CREATE EXTENSION postgis;
   ```    