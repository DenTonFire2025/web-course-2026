// routes/categories.js — GET /categories, POST /categories
const express = require('express');
const db = require('../db');
const { validateCategory } = require('../validation');

const router = express.Router();

// GET /categories — все категории
router.get('/', (req, res) => {
  try {
    const categories = db.prepare('SELECT id, name, type FROM categories ORDER BY type, name').all();
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось получить категории' });
  }
});

// POST /categories — создать категорию { name, type }
router.post('/', (req, res) => {
  try {
    const error = validateCategory(req.body);
    if (error) return res.status(400).json({ error });

    const name = req.body.name.trim();
    const { type } = req.body;
    const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
    // 201 Created + созданный объект
    res.status(201).json({ id: info.lastInsertRowid, name, type });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось создать категорию' });
  }
});

module.exports = router;
