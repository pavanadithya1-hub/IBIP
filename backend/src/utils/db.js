import mongoose from 'mongoose';

export async function connectToDatabase() {
  const mongoUriFromEnv = process.env.MONGO_URI;
  const defaultUri = 'mongodb://127.0.0.1:27017/todoApp';
  const mongoUri = mongoUriFromEnv && mongoUriFromEnv.trim().length > 0 ? mongoUriFromEnv : defaultUri;

  mongoose.set('strictQuery', true);

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    dbName: 'todoApp',
  });

  console.log('Connected to MongoDB');
}


