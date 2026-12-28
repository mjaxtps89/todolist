import mongoose from 'mongoose';
import { getMongoUri } from './env.js';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __studyosMongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__studyosMongooseCache ?? {
  conn: null,
  promise: null,
};
globalThis.__studyosMongooseCache = cache;

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(getMongoUri(), {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
