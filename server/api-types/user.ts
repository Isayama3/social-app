import {IUser} from '../interfaces'; 

export interface ListUsersRequest{}
export interface ListUsersResponse{
  users: Omit<IUser,'password'>[]
}

