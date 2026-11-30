const express = require('express');
const { Op, fn, col } = require('sequelize');
const { Store, Rating } = require('../models');
const { auth, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.use(auth, allowRoles('USER'));

router.get('/stores', async (req, res) => {
  try {
    const { name, address, sortBy = 'name', order = 'ASC' } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const allowedSort = ['name', 'address', 'createdAt'];
    const colName = allowedSort.includes(sortBy) ? sortBy : 'name';
    const dir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      order: [[colName, dir]],
    });

    const myRatings = await Rating.findAll({
      where: { userId: req.user.id },
    });
    const ratingMap = {};
    myRatings.forEach((r) => {
      ratingMap[r.storeId] = r.rating;
    });

    const list = [];
    for (const s of stores) {
      const avg = await Rating.findOne({
        where: { storeId: s.id },
        attributes: [[fn('AVG', col('rating')), 'avgRating']],
        raw: true,
      });
      list.push({
        id: s.id,
        name: s.name,
        address: s.address,
        email: s.email,
        overallRating: avg?.avgRating
          ? Number(Number(avg.avgRating).toFixed(2))
          : 0,
        userRating: ratingMap[s.id] || null,
      });
    }

    if (sortBy === 'overallRating') {
      list.sort((a, b) =>
        dir === 'ASC'
          ? a.overallRating - b.overallRating
          : b.overallRating - a.overallRating
      );
    }

    res.json({ stores: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load stores' });
  }
});

router.post('/ratings', async (req, res) => {
  try {
    const { storeId, rating } = req.body;
    const value = Number(rating);

    if (!storeId || !value || value < 1 || value > 5) {
      return res
        .status(400)
        .json({ message: 'Rating must be between 1 and 5' });
    }

    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const existing = await Rating.findOne({
      where: { userId: req.user.id, storeId },
    });
    if (existing) {
      return res
        .status(400)
        .json({ message: 'You already rated this store. Use update instead.' });
    }

    const created = await Rating.create({
      userId: req.user.id,
      storeId,
      rating: value,
    });

    res.status(201).json({ message: 'Rating submitted', rating: created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to submit rating' });
  }
});

router.put('/ratings/:storeId', async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const value = Number(req.body.rating);

    if (!value || value < 1 || value > 5) {
      return res
        .status(400)
        .json({ message: 'Rating must be between 1 and 5' });
    }

    const existing = await Rating.findOne({
      where: { userId: req.user.id, storeId },
    });
    if (!existing) {
      return res
        .status(404)
        .json({ message: 'No rating found for this store' });
    }

    existing.rating = value;
    await existing.save();

    res.json({ message: 'Rating updated', rating: existing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update rating' });
  }
});

module.exports = router;
