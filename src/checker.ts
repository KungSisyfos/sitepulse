import { pool } from "./db";

type Check = {
  status_code: number | null;
  response_time_ms: number;
  is_up: boolean;
  error_message: string | null;
};

export async function checkUrl(url: string): Promise<Check> {
  const start = performance.now();
  try {
    const response = await fetch(url);
    const result = {
      status_code: response.status,
      response_time_ms: Math.round(performance.now() - start),
      is_up: response.ok,
      error_message: response.ok ? null : `HTTP ${response.status}`,
    };

    return result;
  } catch (err) {
    const result = {
      status_code: null,
      response_time_ms: Math.round(performance.now() - start),
      is_up: false,
      error_message:
        err instanceof Error ? err.message : "Unknown network error",
    };
    return result;
  }
}

export async function runChecks() {
  try {
    const monitorsResult = await pool.query(
      "SELECT id, url FROM monitors WHERE is_active = true",
    );

    for (const monitor of monitorsResult.rows) {
      console.log("Checking: " + monitor.url);
      const { status_code, response_time_ms, is_up, error_message } =
        await checkUrl(monitor.url);
      try {
        await pool.query(
          "INSERT INTO checks (monitor_id, status_code, response_time_ms, is_up, error_message) VALUES ($1, $2, $3, $4, $5)",
          [monitor.id, status_code, response_time_ms, is_up, error_message],
        );
      } catch (err) {
        console.error("Error inserting into Checks table", err);
      }
    }
  } catch (err) {
    console.error("Error running runChecks", err);
  }
}
