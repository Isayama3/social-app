import {OkPacket, RowDataPacket} from "mysql2";
import mysql from "mysql2";
import {DataStore} from "..";
import {IUser,IPost,ILike,IComment} from '../../interfaces';

export class MysqlDataStore implements DataStore{
  private db!:any;

  public async openDb() {
    // const mysql = require('mysql');
    this.db = mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'codersquare'
    });
   
    this.db.connect((err:any) => {
      if (err) throw err;
      console.log('Connected to MySQL Server!');
    });
  }
  
  
  
  private users: IUser[] = [];
  private posts: IPost[] = [];
  private comments: IComment[] = [];
  private likes: ILike[] = [];
  
  createUser(user: IUser): Promise<void>{
    this.users.push(user);
    return Promise.resolve();
  };
  getUserByEmail(email: string): Promise<IUser | undefined>{
    return Promise.resolve(this.users.find(u => u.email === email))
  }
  getUserById(id: string): Promise<IUser | undefined>{
    return Promise.resolve(this.users.find(u => u.id === id))
  }
  getUserByUsername(username: string): Promise<IUser | undefined>{
    return Promise.resolve(this.users.find(u => u.username === username))
  }
  listUsers(): Promise<IUser[]>{
    return Promise.resolve(this.users);
  }
  
  listPosts(): Promise<IPost[]>{
    // return this.db.query<IPost[]>('SELECT * FROM posts')
    return this.db.query("SELECT * FROM posts")

    
    // return this.db.query<IPost[]>("SELECT * FROM posts", (err, res) => {
    //     if (err) reject(err)
    //     else resolve(res)
    //   })
  }
  async createPost(post: IPost): Promise<void>{
    // await this.db.query('INSERT INTO posts () VALUES (id,title,url,postedAt,userId)',post.id,post.title,post.url,post.postedAt,post.userId)
    return console.log('dddd')
  }
  getPost(id: string): Promise<IPost | undefined>{
    return Promise.resolve(this.posts.find(p => p.id === id));
  }
  deletePost(id: string): Promise<void> {
    const index = this.posts.findIndex(p => p.id === id)
    if(index === -1){
      return Promise.resolve(); 
    }
    this.posts.splice(index,1)
    return Promise.resolve();
  }
  
  createLike(like: ILike): Promise<void>{
    this.likes.push(like)
    return Promise.resolve();
  }
  
  listComments(postId: string): Promise<IComment[]>{
    return Promise.resolve(this.comments);
  }
  createComment(comment: IComment): Promise<void>{
    this.comments.push(comment)
    return Promise.resolve();
  }
  deleteComment(id: string): Promise<void>{
    const index = this.comments.findIndex(c => c.id === id)
    if(index === -1){
      return Promise.resolve();
    }
    this.comments.splice(index,11)
    return Promise.resolve();
  }
  
  
}