import { createRouter, createWebHistory } from "vue-router";
import Login from "../views/auth/Login.vue";
import ResetPassword from "../views/auth/ResetPassword.vue";
import ForgetPassword from "../views/auth/ForgetPassword.vue";
import Register from "../views/auth/Register.vue";
import AdminDashboard from "../views/admin/AdminDashboard.vue";
import DashboadStaff from "../views/staff/DashboadStaff.vue";
import Adminlayout from "../Layouts/Adminlayout.vue";
import AdminUser from "../views/admin/AdminUser.vue";
import AdminRoomType from "../views/admin/AdminRoomType.vue";
import AdminRooms from "../views/admin/AdminRooms.vue";
import AdminNightRate from "../views/admin/AdminNightRate.vue";
import AdminReservation from "../views/admin/AdminReservation.vue";
import AdminReport from "../views/admin/AdminReport.vue";
import AdminSetting from "../views/admin/Setting/AdminSetting.vue";
import AdminNotification from "../views/admin/AdminNotification.vue";
import AdminAccount from "../views/admin/AdminAccount.vue";
import AdminProfileView from "../views/admin/AdminProfileView.vue";
import { useAuthStore } from "../stores/authStore";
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
                path:'roomtype',
                component:AdminRoomType
            },
          
            {
                path:'room',
                component:AdminRooms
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

    }
   

]
const router=createRouter({
    history:createWebHistory(),
    routes
})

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


export default router;
