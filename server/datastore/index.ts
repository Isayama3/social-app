import {UserDao} from "./dao/UserDao";
import {LikeDao} from "./dao/LikeDao";
import {PostDao} from "./dao/PostDao";
import {CommentDao} from "./dao/CommentDao";
import {MongoDataStore} from './mongodb';

export interface DataStore extends UserDao, PostDao, LikeDao, CommentDao{}

// Decleration
export let db:DataStore;

// Initialization
export function initDb(store: DataStore = new MongoDataStore()) {
  db = store;
}
