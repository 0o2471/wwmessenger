use argon2::{
    Argon2,
    password_hash::{PasswordHasher, PasswordVerifier, PasswordHash, SaltString, rand_core::OsRng},
};
use axum::{
    extract::State,
    Json, Router,
    http::StatusCode,
    routing::{get, post},
};
use base64::Engine;
use rand::RngCore;
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::{self, FromRow, PgPool};
use uuid::Uuid;

// ---------- Helper struct for queries ----------
#[derive(Debug, sqlx::FromRow)]
struct UserRow {
    id: uuid::Uuid,
    username: String,
    password_hash: String,
    auth_token: String,
    account_id: uuid::Uuid,
}

// ---------- Login request/response structs ----------
#[derive(Deserialize)]
pub struct LoginRequest {
    pub username: String,
    pub password: String,
}

#[derive(Serialize)]
pub struct LoginResponse {
    pub account_id: Uuid,
    pub auth_token: String,
}

// ---------- Me response struct ----------
#[derive(Serialize)]
pub struct MeResponse {
    pub account_id: Uuid,
    pub username: String,
}

#[derive(Deserialize)]
pub struct RegisterRequest {
    pub username: String,
    pub password: String,
}

#[derive(Serialize)]
pub struct RegisterResponse {
    pub account_id: Uuid,
    pub auth_token: String,
}

pub fn auth_routes() -> Router<PgPool> {
    Router::new()
        .route("/register", post(register))
        .route("/login", post(login))
        .route("/logout", post(logout))
        .route("/me", get(me))
}

async fn register(
    State(pool): State<PgPool>,
    Json(request): Json<RegisterRequest>,
) -> Result<(StatusCode, Json<RegisterResponse>), (StatusCode, String)> {
    let username = request.username.trim().to_lowercase();

    if !(3..=32).contains(&username.len()) {
        return Err((
            StatusCode::BAD_REQUEST,
            "Username must be between 3 and 32 characters".to_string(),
        ));
    }

    if request.password.len() < 8 {
        return Err((
            StatusCode::BAD_REQUEST,
            "Password must be at least 8 characters".to_string(),
        ));
    }

    let salt = SaltString::generate(&mut OsRng);
    let password_hash = Argon2::default()
        .hash_password(request.password.as_bytes(), &salt)
        .map_err(|error| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                format!("Failed to hash password: {error}"),
            )
        })?
        .to_string();

    // Generate a time‑ordered UUID v7 for the user
    let user_id = uuid::Uuid::now_v7();
    // Generate a time‑ordered UUID v7 for the account
    let account_id = uuid::Uuid::now_v7();
    // Generate a random auth token (URL‑safe base64, 32 bytes → 43 chars)
    let mut token_bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut token_bytes);
    let auth_token = base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(&token_bytes);

    sqlx::query(
        "INSERT INTO users (id, username, account_id, password_hash, auth_token)\n         VALUES ($1, $2, $3, $4, $5)",
    )
    .bind(user_id)
    .bind(&username)
    .bind(account_id)
    .bind(password_hash)
    .bind(auth_token.clone())
    .execute(&pool)
    .await
    .map_err(|error| {
        if let sqlx::Error::Database(database_error) = &error {
            if database_error.is_unique_violation() {
                return (
                    StatusCode::CONFLICT,
                    "That username is already taken".to_string(),
                );
            }
        }

        (
            StatusCode::INTERNAL_SERVER_ERROR,
            format!("Failed to create user: {error}"),
        )
    })?;

    Ok((StatusCode::CREATED, Json(RegisterResponse { account_id, auth_token })))
}

async fn login(
    State(pool): State<PgPool>,
    Json(request): Json<LoginRequest>,
) -> Result<(StatusCode, Json<LoginResponse>), (StatusCode, String)> {
    let row = sqlx::query_as::<_, UserRow>(
        "SELECT id, username, password_hash, auth_token, account_id FROM users WHERE LOWER(username) = LOWER($1)",
    )
    .bind(request.username.trim())
    .fetch_optional(&pool)
    .await
    .map_err(|error| {
        tracing::error!(%error, "Failed to look up user during login");
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "Unable to log in right now".to_string(),
        )
    })?
    .ok_or((
        StatusCode::UNAUTHORIZED,
        "Invalid credentials".to_string(),
    ))?;

    // Verify password using Argon2
    let parsed_hash = PasswordHash::new(&row.password_hash)
        .map_err(|_| (StatusCode::UNAUTHORIZED, "Invalid credentials".to_string()))?;
    Argon2::default()
        .verify_password(request.password.as_bytes(), &parsed_hash)
        .map_err(|_| (StatusCode::UNAUTHORIZED, "Invalid credentials".to_string()))?;

    Ok((
        StatusCode::OK,
        Json(LoginResponse {
            account_id: row.account_id,
            auth_token: row.auth_token,
        }),
    ))
}

async fn logout(State(_pool): State<PgPool>) -> StatusCode {
    StatusCode::NOT_IMPLEMENTED
}

async fn me(State(_pool): State<PgPool>) -> StatusCode {
    StatusCode::NOT_IMPLEMENTED
}
