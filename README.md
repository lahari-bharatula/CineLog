# CineLog

A full-stack movie tracking and discovery platform inspired by Letterboxd.

Users can search for movies, maintain personalized watchlists, track watched films, and manage their movie history through a modern React-based interface.

## Features

* User registration and login using JWT authentication
* Secure password hashing with bcrypt
* Search and discover movies using the TMDB API
* View detailed movie information
* Add movies to a personal watchlist
* Mark movies as watched
* Move movies between Watchlist and Watched states
* Protected backend routes using authentication middleware
* Persistent login using Zustand and local storage
## Home page
<img width="1309" height="1103" alt="image" src="https://github.com/user-attachments/assets/de20a4c2-2490-43e9-9601-e1da63f178f8" />


## Tech Stack

### Frontend

* React
* Vite
* React Router
* Zustand
* Tailwind CSS
* Axios

### Backend

* Node.js
* Express.js
* JWT Authentication
* bcrypt

### Database

* PostgreSQL (Neon)
* Prisma ORM

### External APIs

* TMDB API

## Architecture

Frontend (React)
->
Backend API (Express)
->
Prisma ORM
->
PostgreSQL Database (Neon)

## Database Design

The application uses a status-based movie tracking model:

* WATCHLIST
* WATCHED

Instead of maintaining separate tables, movie states are stored in a single UserMovie model, making state transitions simple and scalable.

## API Endpoints

### Authentication

POST /api/auth/register

POST /api/auth/login

### Movies

POST /api/movies/watchlist

POST /api/movies/watched

GET /api/movies/watchlist

GET /api/movies/watched

DELETE /api/movies/:movieId

## Future Enhancements

* Movie ratings
* Written reviews
* Custom movie lists
* User profiles
* Follow other users
* Activity feed
* Recommendation engine

## Learning Outcomes

This project was built to gain hands-on experience with:

* Full-stack application development
* React state management
* Authentication and authorization
* REST API design
* PostgreSQL database design
* Prisma ORM
* Modern frontend-backend integration

## Author

Sai Lahari Bharatula
