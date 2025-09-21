const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const userSchema = require('./../schema/userSchema');

dotenv.config({ path: './../config.env' });

// Connect to database
mongoose
  .connect(process.env.DATABASE, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('DB connection successful.'))
  .catch((err) => console.error('DB connection error:', err));

const userData = JSON.parse(
  fs.readFileSync(`${__dirname}/userData.json`, 'utf-8'),
);

// Import data
const importData = async () => {
  try {
    await userSchema.create(userData, { validateBeforeSave: false });
    console.log('Data added to users database');
  } catch (err) {
    console.log(err);
  }
  process.exit();
};

// Delete data
const deleteData = async () => {
  try {
    await userSchema.deleteMany();
    console.log('Data deleted from users database');
  } catch (err) {
    console.log(err);
  }
  process.exit();
};

if (process.argv[2] === '-import') {
  importData();
} else if (process.argv[2] === '-delete') {
  deleteData();
}
