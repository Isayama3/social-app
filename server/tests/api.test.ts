import {afterAll, beforeAll, beforeEach, describe, expect, it, vi} from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import {createApp} from '../app';
import {initDb} from '../datastore';
import {InMemoryDataStore} from '../datastore/memorydb';
import {MongoDataStore} from '../datastore/mongodb';

// Runs against the in-memory store by default. Set TEST_MONGO_URL to run the
// same tests against MongoDB. That database is emptied before every test.
const mongoUrl = process.env.TEST_MONGO_URL;
const app = createApp();

const jane = {firstName: 'Jane', lastName: 'Doe', username: 'jane', email: 'jane@example.com', password: 'change-me-123'};
const omar = {firstName: 'Omar', lastName: 'Ali', username: 'omar', email: 'omar@example.com', password: 'change-me-456'};
const link = {title: 'Express docs', url: 'https://expressjs.com'};

beforeAll(async () => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  if (mongoUrl) await mongoose.connect(mongoUrl);
});

beforeEach(async () => {
  if (mongoUrl) {
    await mongoose.connection.dropDatabase();
    await mongoose.syncIndexes();
    initDb(new MongoDataStore());
  } else {
    initDb(new InMemoryDataStore());
  }
});

afterAll(async () => {
  if (mongoUrl) await mongoose.disconnect();
});

async function signUp(user: typeof jane): Promise<string> {
  const res = await request(app).post('/v1/signup').send(user);
  expect(res.status).toBe(200);
  return res.body.jwt;
}

const as = (jwt: string) => ({Authorization: `Bearer ${jwt}`});

async function listPosts(jwt: string) {
  const res = await request(app).get('/v1/posts').set(as(jwt));
  expect(res.status).toBe(200);
  return res.body.posts.map((p: any) => ({id: p.id ?? p._id, title: p.title, url: p.url}));
}

describe('signup', () => {
  it('returns a token that works on protected routes', async () => {
    const jwt = await signUp(jane);
    await request(app).get('/v1/posts').set(as(jwt)).expect(200);
  });

  it('rejects a missing field', async () => {
    const {email, ...noEmail} = jane;
    await request(app).post('/v1/signup').send(noEmail).expect(400);
  });

  it('rejects an email or username that is already used', async () => {
    await signUp(jane);
    await request(app).post('/v1/signup').send({...omar, email: jane.email}).expect(403);
    await request(app).post('/v1/signup').send({...omar, username: jane.username}).expect(403);
  });
});

describe('signin', () => {
  it.each(['email', 'username'] as const)('accepts the %s as login', async (field) => {
    await signUp(jane);
    const res = await request(app).post('/v1/signin').send({login: jane[field], password: jane.password});
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({email: jane.email, username: jane.username});
    expect(res.body.user).not.toHaveProperty('password');
    await request(app).get('/v1/posts').set(as(res.body.jwt)).expect(200);
  });

  it('rejects a wrong password, an unknown user and a missing password', async () => {
    await signUp(jane);
    await request(app).post('/v1/signin').send({login: jane.email, password: 'wrong'}).expect(403);
    await request(app).post('/v1/signin').send({login: 'nobody', password: 'wrong'}).expect(403);
    await request(app).post('/v1/signin').send({login: jane.email}).expect(400);
  });
});

describe('protected routes', () => {
  it('need a valid token', async () => {
    await request(app).get('/v1/posts').expect(401);
    await request(app).get('/v1/posts').set(as('not-a-token')).expect(401);
  });

  it('list users without password hashes', async () => {
    const jwt = await signUp(jane);
    const res = await request(app).get('/v1/users').set(as(jwt)).expect(200);
    expect(res.body.users).toHaveLength(1);
    expect(res.body.users[0]).toMatchObject({username: 'jane', email: jane.email});
    expect(res.body.users[0]).not.toHaveProperty('password');
  });
});

describe('posts', () => {
  it('can be created, listed, viewed and deleted by their owner', async () => {
    const jwt = await signUp(jane);
    await request(app).post('/v1/post').set(as(jwt)).send(link).expect(200);

    const [post] = await listPosts(jwt);
    expect(post).toMatchObject(link);

    const one = await request(app).get('/v1/post').query({postId: post.id}).set(as(jwt)).expect(200);
    expect(one.body.post).toMatchObject(link);

    await request(app).post('/v1/delete-post').set(as(jwt)).send({id: post.id}).expect(200);
    expect(await listPosts(jwt)).toEqual([]);
    await request(app).post('/v1/delete-post').set(as(jwt)).send({id: post.id}).expect(404);
  });

  it('cannot be deleted by another user', async () => {
    const janeJwt = await signUp(jane);
    const omarJwt = await signUp(omar);
    await request(app).post('/v1/post').set(as(janeJwt)).send(link).expect(200);
    const [post] = await listPosts(janeJwt);

    await request(app).post('/v1/delete-post').set(as(omarJwt)).send({id: post.id}).expect(403);
    expect(await listPosts(janeJwt)).toHaveLength(1);
  });

  it('need a title and a url', async () => {
    const jwt = await signUp(jane);
    await request(app).post('/v1/post').set(as(jwt)).send({title: 'No url'}).expect(400);
  });

  it.runIf(mongoUrl)('return 400 for an id that is not an ObjectId', async () => {
    const jwt = await signUp(jane);
    await request(app).get('/v1/post').query({postId: 'nope'}).set(as(jwt)).expect(400);
  });
});

describe('errors', () => {
  it('returns 400 for malformed JSON', async () => {
    await request(app).post('/v1/signin').set('Content-Type', 'application/json').send('{bad').expect(400);
  });
});
