## Testing the API with Postman

This project uses **JWT authentication**. To test GraphQL queries and subscriptions, follow the steps below.

> **Start the backend in developer mode:**  
```bash
./mvnw spring-boot:run -Dspring-boot.run.arguments="-d"
```

---

## 1. Create Bot Users

To generate bot accounts for testing:

1. Log in with the admin account via the frontend login screen.

2. In the header, there is an option to create bot users.

3. Alternatively, you can create your own account and fill out your profile, including bio and preferences.

4. You need at least one regular user and a few bot users to test GraphQL queries properly.

---

## 2. Login to Get a Token

Use Postman to log in and retrieve a JWT token:

POST request:

```bash
POST http://localhost:8081/login
Content-Type: application/json
```

Body (example JSON):

```JSON
{
  "email": "randomUser@gmail.com",
  "password": "123456"
}
```

---

## 3. Set Up GraphQL in Postman

1. Create a new GraphQL request:

```
http://localhost:8081/graphql
```

2. In the Authorization tab, select Bearer Token and paste the token from Step 2.

3. Set the Content-Type header to application/json.