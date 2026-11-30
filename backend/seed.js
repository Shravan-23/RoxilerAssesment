require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Store, Rating } = require('./models');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Tables recreated');

    const pwd = await bcrypt.hash('Admin@123', 10);
    const userPwd = await bcrypt.hash('User@1234', 10);
    const ownerPwd = await bcrypt.hash('Owner@123', 10);

    const admin = await User.create({
      name: 'Primary System Administrator',
      email: 'admin@roxiler.com',
      password: pwd,
      address: 'Roxiler HQ, Pune Maharashtra India Office Block A',
      role: 'ADMIN',
    });

    const normal = await User.create({
      name: 'Regular Platform Test User One',
      email: 'user@roxiler.com',
      password: userPwd,
      address: '12 MG Road Near Metro Station Bangalore Karnataka 560001',
      role: 'USER',
    });

    const owner = await User.create({
      name: 'Downtown Electronics Store Owner',
      email: 'owner@roxiler.com',
      password: ownerPwd,
      address: '45 Commercial Street Market Area Bangalore Karnataka',
      role: 'STORE_OWNER',
    });

    const owner2 = await User.create({
      name: 'Fresh Grocery Mart Store Owner',
      email: 'owner2@roxiler.com',
      password: ownerPwd,
      address: '88 Lake View Colony Sector 12 Noida Uttar Pradesh',
      role: 'STORE_OWNER',
    });

    const store1 = await Store.create({
      name: 'Downtown Electronics Retail Store',
      email: 'downtown.electronics@stores.com',
      address: '45 Commercial Street Market Area Bangalore Karnataka',
      ownerId: owner.id,
    });

    const store2 = await Store.create({
      name: 'Fresh Grocery Mart And Provisions',
      email: 'fresh.grocery@stores.com',
      address: '88 Lake View Colony Sector 12 Noida Uttar Pradesh',
      ownerId: owner2.id,
    });

    const store3 = await Store.create({
      name: 'City Books And Stationery Hub',
      email: 'city.books@stores.com',
      address: '21 College Road Opposite Library Chennai Tamil Nadu',
      ownerId: null,
    });

    await Rating.create({ userId: normal.id, storeId: store1.id, rating: 4 });
    await Rating.create({ userId: normal.id, storeId: store2.id, rating: 5 });

    // extra normal user so owner dashboard has more rows
    const normal2 = await User.create({
      name: 'Second Registered Normal Shopper',
      email: 'user2@roxiler.com',
      password: userPwd,
      address: '9 Park Avenue Lane West Side Mumbai Maharashtra 400001',
      role: 'USER',
    });
    await Rating.create({ userId: normal2.id, storeId: store1.id, rating: 3 });

    console.log('Seed done. Login with:');
    console.log('  admin@roxiler.com / Admin@123');
    console.log('  user@roxiler.com  / User@1234');
    console.log('  owner@roxiler.com / Owner@123');
    console.log('Admin id:', admin.id, 'Store1:', store1.id, 'Store3:', store3.id);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed', err);
    process.exit(1);
  }
}

seed();
