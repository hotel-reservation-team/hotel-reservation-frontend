import { createRouter, createWebHistory } from "vue-router";
import Login from "../views/auth/Login.vue";
import ResetPassword from "../views/auth/ResetPassword.vue";
import ForgetPassword from "../views/auth/ForgetPassword.vue";
import Register from "../views/auth/Register.vue";
import RoomTypesView from "../views/admin/room-types/RoomTypesView.vue";
import RoomTypeFormView from "../views/admin/room-types/RoomTypeFormView.vue";
import AdminDashboard from "../views/admin/AdminDashboard.vue";
import DashboadStaff from "../views/staff/DashboadStaff.vue";
import Adminlayout from "../Layouts/Adminlayout.vue";
import AdminUser from "../views/admin/AdminUser.vue";
import AdminNightRate from "../views/admin/AdminNightRate.vue";
import AdminReservation from "../views/admin/AdminReservation.vue";
import AdminReport from "../views/admin/AdminReport.vue";
import AdminSetting from "../views/admin/Setting/AdminSetting.vue";
import AdminNotification from "../views/admin/AdminNotification.vue";
import AdminAccount from "../views/admin/AdminAccount.vue";
import AdminProfileView from "../views/admin/AdminProfileView.vue";
import { useAuthStore } from "../stores/authStore";
import RoomsView from "../views/admin/rooms/RoomsView.vue";
import RoomFormView from "../views/admin/rooms/RoomFormView.vue";
import RoomDetailView from "../views/admin/rooms/RoomDetailView.vue";
import { useAuthStore } from "../stores/authStore";
import Unauthorized from "../views/Unauthorized.vue";
const routes=[
    {
        path:'/',
        redirect:'/login'
    },
    {
        path:'/login',
        component:Login

    },
    {
        path:'/forgot-password',
        component:ForgetPassword

    },
    {
        path:'/reset-password',
        component:ResetPassword

    },
    {
        path:'/register',
        component:Register

    },
    // {
    //     path:'/roomtypes',
    //     redirect:'/admin/room-types',
    // },
    {
        path:'/admin',
        component:Adminlayout,
        meta:{requireAuth:true,role:'admin'},
        children:[
            {
                path:'',
                redirect:'/admin/dashboard'
            },
            {
                path:'dashboard',
                component:AdminDashboard
            },
            {
                path:'user',
                component:AdminUser
            },
            {
                path:'room-types',
                name:'room-types',
                component:RoomTypesView
            },
            {
                path:'room-types/new',
                name:'room-type-create',
                component:RoomTypeFormView
            },
            {
                path:'room-types/:id/edit',
                name:'room-type-edit',
                component:RoomTypeFormView,
                props: true,
            },
            {
                path:'rooms',
                component:RoomsView
            },
            {
                path:'rooms/new',
                name:'room-create',
                component:RoomFormView
            },
            {
                path:'rooms/:id',
                name:'room-detail',
                component:RoomDetailView,
                props:true,
            },
            {
                path:'rooms/:id/edit',
                name:'room-edit',
                component:RoomFormView,
                props:true,
            },
            {
                path:'nightrate',
                component:AdminNightRate
            },
          
            {
                path:'reservation',
                component:AdminReservation
            },
          
            {
                path:'report',
                component:AdminReport
            },
            {
                path:'setting',
                component:AdminSetting
            },
            {
                path:'notification',
                component:AdminNotification
            },
            {
                path:'account',
                component:AdminAccount
            },
            {
                path:'profile',
                component:AdminProfileView
            },

        ]
    },
    {
        path:'/staff/staffdashboard',
        component:DashboadStaff,
        meta:{requireAuth:true,role:'staff'}

    },
    {
        path: '/unauthorized',
        name: 'Unauthorized',
        component: Unauthorized
    },
   

];
const router=createRouter({
    history:createWebHistory(),
    routes,
})

<<<<<<< HEAD
router.beforeEach((to) => {
    if (!to.meta.requireAuth) return true;

    const authStore = useAuthStore();
    if (!authStore.isAuthenticated || !authStore.user) {
        return { path: '/login', query: { redirect: to.fullPath } };
    }

    const requiredRole = to.meta.role;
    if (typeof requiredRole === 'string' && authStore.user.role.toLowerCase() !== requiredRole.toLowerCase()) {
        return authStore.user.role.toLowerCase() === 'admin'
            ? '/admin/dashboard'
            : '/staff/staffdashboard';
    }

    return true;
});
=======
// Route Protection
router.beforeEach((to) => {
  const authStore = useAuthStore()
>>>>>>> origin/feature/room-management

  // 1. Check authentication
  if (to.meta.requireAuth && (!authStore.isAuthenticated || !authStore.user)) {
    return '/login'
  }

  // 2. Check user role
  if ( to.meta.role && authStore.user?.role !== to.meta.role ) {
    return '/unauthorized'
  }

  // 3. Allow navigation
  return true
})

export default router;
