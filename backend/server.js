require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "API funcionando",
      dbTime: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "No conecta con la base de datos"
    });
  }
});

// Obtener todas las películas
app.get("/movies", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM movies ORDER BY id ASC");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener películas" });
  }
});

// Obtener una película por id
app.get("/movies/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM movies WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Película no encontrada" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener la película" });
  }
});

// Crear película
app.post("/movies", async (req, res) => {
  try {
    const { title, genre, duration, rating, showtime } = req.body;

    const result = await pool.query(
      `INSERT INTO movies (title, genre, duration, rating, showtime)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, genre, duration, rating, showtime]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al crear película" });
  }
});

// Actualizar película
app.put("/movies/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, genre, duration, rating, showtime } = req.body;

    const result = await pool.query(
      `UPDATE movies
       SET title = $1, genre = $2, duration = $3, rating = $4, showtime = $5
       WHERE id = $6
       RETURNING *`,
      [title, genre, duration, rating, showtime, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Película no encontrada" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar película" });
  }
});

// Eliminar película
app.delete("/movies/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM movies WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Película no encontrada" });
    }

    res.json({ message: "Película eliminada correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar película" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});

app.get("/movies", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM movies");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener películas" });
  }
});