mod routes;

use axum::Router;
use sqlx::postgres::PgPoolOptions;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| tracing_subscriber::EnvFilter::new("info")),
        )
        .init();

    dotenv::dotenv().ok();
    let database_url = std::env::var("DATABASE_URL")
        .expect("DATABASE_URL must be set. Run `neon deploy` and start with the project .env loaded.");

    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&database_url)
        .await
        .expect("failed to connect to Neon Postgres");

    let app = Router::new()
        .nest("/api/auth", routes::auth::auth_routes())
        .with_state(pool);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3001")
        .await
        .expect("failed to bind API listener");

    println!("API listening on {}", listener.local_addr().unwrap());
    axum::serve(listener, app)
        .await
        .expect("API server failed");
}
