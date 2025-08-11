import { RequestHandler } from "express";
import { Pool } from "pg";

// Database connection - adjust these settings to match your database
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "khelmitra",
  password: "Super1", // Replace with your actual password
  port: 5432,
});

// Login handler
export const handleLogin: RequestHandler = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Call PostgreSQL login function
    const result = await pool.query("SELECT * FROM simple_login($1, $2)", [
      email,
      password,
    ]);

    const loginResult = result.rows[0];

    if (loginResult.success) {
      // Check if role matches (if specified)
      if (
        role &&
        loginResult.user_role !== role &&
        loginResult.user_role !== "admin"
      ) {
        return res.status(403).json({
          success: false,
          message: `Access denied. This login is for ${role}s only.`,
        });
      }

      // Return success response
      res.json({
        success: true,
        message: loginResult.message,
        user: {
          id: loginResult.user_id,
          name: loginResult.user_name,
          role: loginResult.user_role,
          email: email,
        },
        session_token: loginResult.session_token,
      });
    } else {
      // Return error response
      res.status(401).json({
        success: false,
        message: loginResult.message,
      });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Session validation handler
export const handleValidateSession: RequestHandler = async (req, res) => {
  try {
    const sessionToken =
      req.headers.authorization?.replace("Bearer ", "") ||
      req.body.sessionToken;

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: "No session token provided",
      });
    }

    const result = await pool.query("SELECT * FROM check_session($1)", [
      sessionToken,
    ]);

    const sessionResult = result.rows[0];

    if (sessionResult.valid) {
      res.json({
        success: true,
        user: {
          id: sessionResult.user_id,
          name: sessionResult.user_name,
          role: sessionResult.user_role,
          email: sessionResult.email,
        },
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }
  } catch (error) {
    console.error("Session validation error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Logout handler
export const handleLogout: RequestHandler = async (req, res) => {
  try {
    const sessionToken =
      req.headers.authorization?.replace("Bearer ", "") ||
      req.body.sessionToken;

    if (sessionToken) {
      await pool.query("SELECT simple_logout($1)", [sessionToken]);
    }

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
