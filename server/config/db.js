import mongoose from 'mongoose';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/kp_industries';

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3500 });
    console.log('MongoDB connected (persistent)');
    return { mode: 'persistent' };
  } catch (error) {
    console.warn(`Persistent MongoDB is not reachable (${error.message}).`);
    console.warn('Starting an in-memory MongoDB so the first run still works...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const memory = await MongoMemoryServer.create();
      await mongoose.connect(memory.getUri());
      console.log('In-memory MongoDB started. Data lasts until this server process stops.');
      return { mode: 'memory' };
    } catch (memoryError) {
      console.error('Could not start MongoDB.');
      console.error('Install MongoDB locally or set MONGO_URI, then start the server again.');
      console.error(memoryError.message);
      process.exit(1);
    }
  }
}
