import { Tables, TablesInsert } from './database.types'

export type Profile = Tables<'profiles'>

export type Product = Tables<'products'>
export type Routine = Tables<'user_routines'>
export type Procedure = Tables<'procedures'>
export type FinishedProduct = Tables<'finished_products'>

export type ProductInsert = TablesInsert<'products'>
