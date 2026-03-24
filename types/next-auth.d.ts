import 'next-auth'
import { DefaultSession, DefaultJWT } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: number
      role: 'COURIER' | 'ADMIN' | 'SUPER_ADMIN' | 'CUSTOMER'
    } & DefaultSession['user']
  }

  interface User {
    id: number
    role: 'COURIER' | 'ADMIN' | 'SUPER_ADMIN' | 'CUSTOMER'
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: 'COURIER' | 'ADMIN' | 'SUPER_ADMIN' | 'CUSTOMER'
  }
}
