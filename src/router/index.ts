import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/authStore";
import Login from "../views/auth/Login.vue";
import ResetPassword from "../views/auth/ResetPassword.vue";
import ForgetPassword from "../views/auth/ForgetPassword.vue";
import Register from "../views/auth/Register.vue";
import RoomTypesView from "../views/admin/room-types/RoomTypesView.vue";
import RoomTypeFormView from "../views/admin/room-types/RoomTypeFormView.vue";
import RoomTypeDetailView from "../views/admin/room-types/RoomTypeDetailView.vue";
import AdminDashboard from "../views/admin/AdminDashboard.vue";
import DashboadStaff from "../views/staff/DashboadStaff.vue";
import StaffLayout from "../Layouts/StaffLayout.vue";
import StaffWorkspaceView from "../views/staff/StaffWorkspaceView.vue";
import StaffPaymentView from "../views/staff/StaffPaymentView.vue";
import StaffAvailabilityView from "../views/staff/StaffAvailabilityView.vue";
import Adminlayout from "../Layouts/Adminlayout.vue";
import UserList from "../views/admin/users/UserList.vue";
import CreateUser from "../views/admin/users/CreateUser.vue";
import UserDetails from "../views/admin/users/UserDetails.vue";
import EditUser from "../views/admin/users/EditUser.vue";
import AdminReservation from "../views/admin/AdminReservation.vue";
import AdminReport from "../views/admin/AdminReport.vue";
import AdminSetting from "../views/admin/Setting/AdminSetting.vue";
import AdminNotification from "../views/admin/AdminNotification.vue";
import AdminAccount from "../views/admin/AdminAccount.vue";
import AdminProfileView from "../views/admin/AdminProfileView.vue";
import RoomsView from "../views/admin/rooms/RoomsView.vue";
import RoomFormView from "../views/admin/rooms/RoomFormView.vue";
import RoomDetailView from "../views/admin/rooms/RoomDetailView.vue";
import CreateReservation from "../components/reservation/CreateReservation.vue";
import ReservationDetail from "../components/reservation/ReservationDetail.vue";
import EditReservation from "../components/reservation/EditReservation.vue";
import ReservationPayment from "../components/reservation/ReservationPayment.vue";
import UnauthorizedView from "../views/UnauthorizedView.vue";
import { dashboardPath, normalizeRole } from "../utils/roles";
import CheckInView from "../views/admin/CheckInView.vue";
import CheckInDetailView from "../views/admin/CheckInDetailView.vue";
import CheckOutView from "../views/admin/CheckOutView.vue";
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
        path:'/unauthorized',
        component:UnauthorizedView,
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
                redirect:'/admin/users'
            },
            {
                path:'users',
                name:'users',
                component:UserList
            },
            {
                path:'users/create',
                name:'user-create',
                component:CreateUser
            },
            {
                path:'users/:id',
                name:'user-detail',
                component:UserDetails,
                props:true,
            },
            {
                path:'users/:id/edit',
                name:'user-edit',
                component:EditUser,
                props:true,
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
                path:'room-types/:id',
                name:'room-type-detail',
                component:RoomTypeDetailView,
                props: true,
            },
            {
                path:'room-types/:id/edit',
                name:'room-type-edit',
                component:RoomTypeFormView,
                props: true,
            },
            {
                path:'rooms',
                name:'rooms',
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
                path:'check-in',
                name:'admin-check-in',
                component:CheckInView
            },
            { path:'check-in/:id', name:'admin-check-in-detail', component:CheckInDetailView },
            {
                path:'check-out',
                component:CheckOutView
            },
          
            {
                path:'reservation',
                component:AdminReservation
            },
            {
                path:'reservation/create',
                name:'reservation-create',
                component:CreateReservation
            },
            // Accept the staff-style create URL in case an existing link uses it.
            {
                path:'reservation/new',
                name:'reservation-create-new',
                component:CreateReservation
            },
            {
                path:'reservation/:id',
                component:ReservationDetail
            },
            {
                path:'reservation/:id/payment',
                name:'reservation-payment',
                component:ReservationPayment,
                props:true,
            },
            {
                path:'reservation/:id/edit',
                component:EditReservation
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
        path:'/staff',
        component:StaffLayout,
        meta:{requireAuth:true,role:'receptionist'},
        children:[
            { path:'', redirect:'/staff/staffdashboard' },
            { path:'staffdashboard', component:DashboadStaff },
            { path:'availability', component:StaffAvailabilityView },
            { path:'reservations', name:'staff-reservations', component:AdminReservation },
            { path:'reservations/new', name:'staff-reservation-create', component:CreateReservation },
            { path:'reservations/:id', name:'staff-reservation-detail', component:ReservationDetail, props:true },
            { path:'reservations/:id/edit', name:'staff-reservation-edit', component:EditReservation, props:true },
            { path:'reservations/:id/payment', name:'staff-reservation-payment', component:ReservationPayment, props:true },
            { path:'check-in', name:'staff-check-in', component:CheckInView },
            { path:'check-in/:id', name:'staff-check-in-detail', component:CheckInDetailView },
            { path:'check-out', component:CheckOutView },
            { path:'payments', component:StaffPaymentView },
            { path:'profile', component:AdminProfileView },
        ]
    },

   

];
const router=createRouter({
    history:createWebHistory(),
    routes,
    scrollBehavior(_to, _from, savedPosition) {
    // When using browser Back/Forward button
    if (savedPosition) {
      return savedPosition;
    }

    // When navigating to a new page
    return {
      top: 0,
    };
  },
})

router.beforeEach((to) => {
    if (!to.meta.requireAuth) return true;

    const authStore = useAuthStore();
    if (!authStore.isAuthenticated || !authStore.user) {
        return { path: '/login', query: { redirect: to.fullPath } };
    }

    const currentRole = normalizeRole(authStore.user.role);
    if (!currentRole) return '/unauthorized';

    const requiredRole = to.meta.role;
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    const hasRoleRequirement = allowedRoles.some((role) => typeof role === 'string');
    const isAllowed = allowedRoles.some(
        (role) => typeof role === 'string' && normalizeRole(role) === currentRole
    );
    if (hasRoleRequirement && !isAllowed) {
        return dashboardPath(currentRole) ?? '/unauthorized';
    }

    return true;
});

export default router;
