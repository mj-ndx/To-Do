# To-Do App - REST API + SQL + Docker

Full-stack To-Do application for the Web- assignment.

## Repository
```link
https://github.com/mj-ndx/To-Do.git
```

The project contains:

- React + Vite frontend
- Node.js + Express backend
- PostgreSQL databaseTechnologien
- REST API for To-Do CRUD operations
- Search, filtering and sorting
- OpenAPI specification
- Jest + Supertest API tests
- Docker Compose setup

## Requirements
   
Docker  

## Installation

Bash:

```bash
docker compose up --build
```

Open the frontend:

```text
http://localhost:5173
```

Open the API overview:

```text
http://localhost:5000/api
```


## OpenAPI Documentation

The OpenAPI specification is stored in:

```text
backend/openapi/openapi.yaml
```

When Docker is running, it is also available at:

```text
http://localhost:5000/openapi/openapi.yaml
```

You can open this YAML file in Swagger Editor or another OpenAPI viewer.

## Running Tests

Start the Docker first then run the tests with:

```bash
docker compose exec backend npm test
```

The tests cover:

- API overview endpoint
- Creating To-Dos
- Reading To-Dos
- Searching To-Dos
- Filtering by importance
- Filtering by completion state
- Sorting To-Dos
- Updating To-Dos
- Deleting To-Dos
