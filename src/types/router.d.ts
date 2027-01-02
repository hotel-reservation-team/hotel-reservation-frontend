
import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    role?: 'admin' | 'receptionist' | Array<'admin' | 'receptionist'>
    requireAuth?: boolean
    staffScreen?: string
  }
}
