const express = require('express');
const { fn, col } = require('sequelize');
const { Store, Rating, User } = require('../models');
const { auth, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.use(auth, allowRoles('STORE_OWNER'));

router.get('/dashboard', async (req, res) => {
  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });
    if (!store) {
      return res.json({
        store: null,
        averageRating: 0,
        raters: [],
        message: 'No store linked to this account yet',
      });
    }

    const avg = await Rating.findOne({
      where: { storeId: store.id },
      attributes: [[fn('AVG', col('rating')), 'avgRating']],
      raw: true,
    });

    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'address'],
        },
      ],
      order: [['updatedAt', 'DESC']],
    });

    const raters = ratings.map((r) => ({
      ratingId: r.id,
      rating: r.rating,
      submittedAt: r.updatedAt,
      user: r.user,
    }));

    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
      },
      averageRating: avg?.avgRating
        ? Number(Number(avg.avgRating).toFixed(2))
        : 0,
      raters,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load owner dashboard' });
  }
});

module.exports = router;
