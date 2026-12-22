import {db} from '../datastore';
import {ExpressHandler} from '../types';
import {IUser} from '../interfaces';
import crypto from 'crypto'
import {ListUsersRequest,ListUsersResponse} from '../api-types/user';

export const listUsersHandler: ExpressHandler<ListUsersRequest,ListUsersResponse> = async(req,res) => {
    const users = await db.listUsers() || []
    // never return the password hash
    res.send({users: users.map(({id,firstName,lastName,username,email}) => ({id,firstName,lastName,username,email}))})
  }