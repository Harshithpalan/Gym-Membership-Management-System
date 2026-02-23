import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { firestoreDb } from "./firebase"
import bcrypt from "bcryptjs"

interface User {
  id: string
  email: string
  password: string
  name: string
  role: string
  createdAt: any
  updatedAt: any
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          // Get user from Firebase
          const user = await firestoreDb.getUserByEmail(credentials.email as string) as User
          
          if (!user) {
            // Create default admin user if doesn't exist
            if (credentials.email === "admin@gym.com") {
              const hashedPassword = await bcrypt.hash("admin123", 12)
              const newUser = await firestoreDb.createUser({
                email: "admin@gym.com",
                password: hashedPassword,
                name: "Admin User",
                role: "ADMIN",
                createdAt: new Date(),
                updatedAt: new Date()
              }) as User
              return {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                role: newUser.role
              }
            }
            return null
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password as string,
            user.password
          )

          if (!isPasswordValid) {
            return null
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
          }
        } catch (error) {
          console.error("Auth error:", error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role as string
      }
      return session
    }
  },
  pages: {
    signIn: "/login"
  }
})
