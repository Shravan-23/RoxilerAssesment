const express = require('express');
const bcrypt = require('bcryptjs');
const { Op, fn, col } = require('sequelize');
const { User, Store, Rating } = require('../models');
const { auth, allowRoles } = require('../middleware/auth');
const {
  validateUserPayload,
  isValidEmail,
  isValidName,
  isValidAddress,
  getEmailError,
  normalizeEmail,
} = require('../utils/validate');

const router = express.Router();

router.use(auth, allowRoles('ADMIN'));

router.get('/dashboard', async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load dashboard' });
  }
});

router.post('/users', async (req, res) => {
  try {
    const errors = validateUserPayload(req.body);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const { name, email, address, password, role } = req.body;
    const userRole = role || 'USER';

    const emailNorm = normalizeEmail(email);
    const exists = await User.findOne({
      where: { email: emailNorm },
    });
    if (exists) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: emailNorm,
      address: address.trim(),
      password: hashed,
      role: userRole,
    });

    res.status(201).json({
      message: 'User created',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create user' });
  }
});

router.post('/stores', async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    if (!isValidName(name)) {
      return res
        .status(400)
        .json({ message: 'Store name must be 20-60 characters' });
    }
    const storeEmailErr = getEmailError(email);
    if (storeEmailErr) {
      return res.status(400).json({ message: storeEmailErr });
    }
    if (!isValidAddress(address)) {
      return res.status(400).json({ message: 'Invalid address' });
    }

    const emailNorm = normalizeEmail(email);
    const exists = await Store.findOne({
      where: { email: emailNorm },
    });
    if (exists) {
      return res.status(400).json({ message: 'Store email already exists' });
    }

    let owner = null;
    if (ownerId) {
      owner = await User.findByPk(ownerId);
      if (!owner || owner.role !== 'STORE_OWNER') {
        return res
          .status(400)
          .json({ message: 'ownerId must belong to a STORE_OWNER' });
      }
    }

    const store = await Store.create({
      name: name.trim(),
      email: emailNorm,
      address: address.trim(),
      ownerId: owner ? owner.id : null,
    });

    res.status(201).json({ message: 'Store added', store });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create store' });
  }
});

// create store owner + store together (handy for admin form)
router.post('/stores-with-owner', async (req, res) => {
  try {
    const { name, email, address, password, storeName, storeEmail, storeAddress } =
      req.body;

    const errors = validateUserPayload({
      name,
      email,
      address,
      password,
      role: 'STORE_OWNER',
    });
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }
    if (!isValidName(storeName)) {
      return res
        .status(400)
        .json({ message: 'Store name must be 20-60 characters' });
    }
    const storeEmailErr = getEmailError(storeEmail);
    if (storeEmailErr) {
      return res.status(400).json({ message: storeEmailErr });
    }
    if (!isValidAddress(storeAddress)) {
      return res.status(400).json({ message: 'Invalid store address' });
    }

    const ownerEmailNorm = normalizeEmail(email);
    const storeEmailNorm = normalizeEmail(storeEmail);

    const emailTaken = await User.findOne({
      where: { email: ownerEmailNorm },
    });
    if (emailTaken) {
      return res.status(400).json({ message: 'Owner email already exists' });
    }
    const storeEmailTaken = await Store.findOne({
      where: { email: storeEmailNorm },
    });
    if (storeEmailTaken) {
      return res.status(400).json({ message: 'Store email already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const owner = await User.create({
      name: name.trim(),
      email: ownerEmailNorm,
      address: address.trim(),
      password: hashed,
      role: 'STORE_OWNER',
    });

    const store = await Store.create({
      name: storeName.trim(),
      email: storeEmailNorm,
      address: storeAddress.trim(),
      ownerId: owner.id,
    });

    res.status(201).json({
      message: 'Store and owner created',
      owner: {
        id: owner.id,
        name: owner.name,
        email: owner.email,
        role: owner.role,
      },
      store,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create store with owner' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', order = 'ASC' } =
      req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    if (role) where.role = role;

    const allowedSort = ['name', 'email', 'address', 'role', 'createdAt'];
    const colName = allowedSort.includes(sortBy) ? sortBy : 'name';
    const dir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [[colName, dir]],
    });

    // for store owners, attach average rating of their store(s)
    const result = [];
    for (const u of users) {
      const obj = u.toJSON();
      if (u.role === 'STORE_OWNER') {
        const stores = await Store.findAll({ where: { ownerId: u.id } });
        if (stores.length) {
          const storeIds = stores.map((s) => s.id);
          const avg = await Rating.findOne({
            where: { storeId: { [Op.in]: storeIds } },
            attributes: [[fn('AVG', col('rating')), 'avgRating']],
            raw: true,
          });
          obj.rating = avg?.avgRating
            ? Number(Number(avg.avgRating).toFixed(2))
            : 0;
        } else {
          obj.rating = 0;
        }
      }
      result.push(obj);
    }

    res.json({ users: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const obj = user.toJSON();
    if (user.role === 'STORE_OWNER') {
      const stores = await Store.findAll({ where: { ownerId: user.id } });
      obj.stores = stores;
      if (stores.length) {
        const avg = await Rating.findOne({
          where: { storeId: { [Op.in]: stores.map((s) => s.id) } },
          attributes: [[fn('AVG', col('rating')), 'avgRating']],
          raw: true,
        });
        obj.rating = avg?.avgRating
          ? Number(Number(avg.avgRating).toFixed(2))
          : 0;
      } else {
        obj.rating = 0;
      }
    }

    res.json({ user: obj });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
});

router.get('/stores', async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', order = 'ASC' } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const allowedSort = ['name', 'email', 'address', 'createdAt'];
    const colName = allowedSort.includes(sortBy) ? sortBy : 'name';
    const dir = String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      order: [[colName, dir]],
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email'],
        },
      ],
    });

    const withRatings = [];
    for (const s of stores) {
      const avg = await Rating.findOne({
        where: { storeId: s.id },
        attributes: [[fn('AVG', col('rating')), 'avgRating']],
        raw: true,
      });
      const obj = s.toJSON();
      obj.rating = avg?.avgRating
        ? Number(Number(avg.avgRating).toFixed(2))
        : 0;
      withRatings.push(obj);
    }

    // optional sort by rating
    if (sortBy === 'rating') {
      withRatings.sort((a, b) =>
        dir === 'ASC' ? a.rating - b.rating : b.rating - a.rating
      );
    }

    res.json({ stores: withRatings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch stores' });
  }
});

module.exports = router;
