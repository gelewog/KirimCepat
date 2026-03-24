import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { logCourierLogin } from '@/lib/audit'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email dan password wajib diisi')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: {
            courier: true,
          },
        })

        if (!user) {
          throw new Error('User tidak ditemukan')
        }

        if (user.status === 'SUSPENDED') {
          // Log failed login attempt - suspended account
          await logCourierLogin(user.id, user.email, false).catch(console.error)
          throw new Error('Akun Anda telah dinonaktifkan. Hubungi admin.')
        }

        if (!user.password || user.password === '') {
          // Log failed login attempt
          await logCourierLogin(user.id, user.email, false).catch(console.error)
          throw new Error('Gunakan fitur "Masuk dengan Google" untuk akun ini')
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          // Log failed login attempt - wrong password
          await logCourierLogin(user.id, user.email, false).catch(console.error)
          throw new Error('Password salah')
        }

        // For courier, check verification status
        if (user.role === 'COURIER' && user.courier && !user.courier.isVerified) {
          // Log failed login attempt - unverified courier
          await logCourierLogin(user.id, user.email, false).catch(console.error)
          throw new Error('Akun kurir Anda belum diverifikasi. Menunggu approval admin.')
        }

        // Log successful login
        await logCourierLogin(user.id, user.email, true).catch(console.error)

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as 'COURIER' | 'ADMIN' | 'SUPER_ADMIN' | 'CUSTOMER',
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, account }) {
      // Handle Google sign-in - create or update user in our database
      if (account?.provider === 'google' && account.providerAccountId) {
        // Check if user exists in our database
        let dbUser = await prisma.user.findUnique({
          where: { email: token.email as string },
        })

        if (!dbUser && token.email) {
          dbUser = await prisma.user.create({
            data: {
              name: token.name || token.email.split('@')[0],
              email: token.email,
              password: '', // No password for Google users
              role: 'CUSTOMER',
              status: 'ACTIVE',
            },
          })

          // Add Push Notification for new Google user registrations
          const admins = await prisma.user.findMany({
            where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } }
          })

          if (admins.length > 0) {
            await Promise.all(
              admins.map(admin => 
                prisma.pushNotification.create({
                  data: {
                    userId: admin.id,
                    title: 'Pelanggan Baru (Google)',
                    body: `${dbUser!.name} telah mendaftar sebagai pelanggan menggunakan Google.`,
                    type: 'SYSTEM',
                    role: 'ADMIN'
                  }
                })
              )
            )
          }
        }

        // Add user info to token
        if (dbUser) {
          token.id = dbUser.id.toString()
          token.role = dbUser.role
        }
      } else if (user) {
        // Handle credentials sign-in
        token.id = user.id.toString()
        token.role = user.role as 'COURIER' | 'ADMIN' | 'SUPER_ADMIN' | 'CUSTOMER'
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = parseInt(token.id as string)
        session.user.role = token.role as 'COURIER' | 'ADMIN' | 'SUPER_ADMIN' | 'CUSTOMER'
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
}
