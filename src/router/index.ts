import { createRouter, createWebHistory } from "vue-router";
import Login from "../views/auth/Login.vue";
import ResetPassword from "../views/auth/ResetPassword.vue";
import ForgetPassword from "../views/auth/ForgetPassword.vue";
import Register from "../views/auth/Register.vue";
import AdminDashboard from "../views/admin/AdminDashboard.vue";
import DashboadStaff from "../views/staff/DashboadStaff.vue";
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
        path:'/admin/admindashboard',
        component:AdminDashboard,
        meta:{requireAuth:true,role:'admin'}
    },
    {
        path:'/staff/staffdashboard',
        component:DashboadStaff,
        meta:{requireAuth:true,role:'staff'}

    },

]
const router=createRouter({
    history:createWebHistory(),
    routes
})

// router.beforeEach((to) => {
//     if (to.path === '/forgot-password') {
//         sessionStorage.removeItem('serey-password-reset-complete')
//     }

//     if (to.path === '/reset-password' && sessionStorage.getItem('serey-password-reset-complete') === 'true') {
//         return { path: '/login', replace: true }
//     }
// })

export default router;
