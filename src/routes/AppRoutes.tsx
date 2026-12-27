import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

import StorefrontLayout from "../layouts/StorefrontLayout";
import WorkspaceLayout from "../layouts/WorkspaceLayout";

import LoginPage from "../Pages/auth/LoginPage";
import RegisterPage from "../Pages/auth/RegisterPage";
import ForgotPasswordPage from "../Pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "../Pages/auth/ResetPasswordPage";
import NotFoundPage from "../Pages/NotFoundPage";

import DashboardPage from "../Pages/dashboard/DashboardPage";
import BusinessesPage from "../Pages/businesses/BusinessesPage";
import BusinessDetailsPage from "../Pages/businesses/BusinessDetailsPage";
import ProductsPage from "../Pages/products/ProductsPage";
import OrdersPage from "../Pages/orders/OrdersPage";
import InventoryPage from "../Pages/inventory/InventoryPage";
import SurplusOpportunitiesPage from "../Pages/inventory/SurplusOpportunitiesPage";
import PromotionsPage from "../Pages/promotions/PromotionsPage";
import StaffPage from "../Pages/staff/StaffPage";
import SellerSubscriptionsPage from "../Pages/subscriptions/SellerSubscriptionsPage";
import ReportsPage from "../Pages/businesses/ReportsPage";
import SellerPlansPage from "../Pages/businesses/SellerPlansPage";
import SellerBillingPage from "../Pages/businesses/SellerBillingPage";
import MerchantAiPage from "../Pages/businesses/MerchantAiPage";
import B2BProcurementPage from "../Pages/procurement/B2BProcurementPage";

import AdminDashboardPage from "../Pages/admin/AdminDashboardPage";
import MarketplaceApprovalsPage from "../Pages/admin/MarketplaceApprovalsPage";

import CustomerHomePage from "../Pages/customer/CustomerHomePage";
import CustomerBusinessesPage from "../Pages/customer/CustomerBusinessesPage";
import CustomerBusinessPage from "../Pages/customer/CustomerBusinessPage";
import CustomerProductDetailsPage from "../Pages/customer/CustomerProductDetailsPage";
import CustomerOrdersPage from "../Pages/customer/CustomerOrdersPage";
import CustomerSubscriptionsPage from "../Pages/customer/CustomerSubscriptionsPage";
import CartPage from "../Pages/customer/CartPage";
import CustomerAddressPage from "../Pages/customer/CustomerAddressPage";
import CheckoutPage from "../Pages/payment/CheckoutPage";
import PaymentResultPage from "../Pages/customer/PaymentResultPage";
import SubscriptionCheckoutPage from "../Pages/payment/SubscriptionCheckoutPage";
import CustomerProfilePage from "../Pages/customer/CustomerProfilePage";
import CustomerHealthProfilePage from "../Pages/customer/CustomerHealthProfilePage";
import NutritionRecipesPage from "../Pages/customer/NutritionRecipesPage";
import SmartShoppingPage from "../Pages/customer/SmartShoppingPage";
import NutritionAiPage from "../Pages/nutrition-ai/NutritionAiPage";

/** SuperAdmin/Admin-only area. */
function AdminRoute() {
  const { role } = useAuth();

  if (role !== "SuperAdmin" && role !== "Admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

/** Customer-only storefront area. */
function CustomerRoute() {
  const { role } = useAuth();

  if (role !== "Customer") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

/** Seller / staff workspace area. */
function SellerRoute() {
  const { role } = useAuth();

  if (role === "Customer") {
    return <Navigate to="/customer" replace />;
  }

  if (
    role !== "Seller" &&
    role !== "StoreManager" &&
    role !== "Admin" &&
    role !== "SuperAdmin"
  ) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Admin area */}
        <Route element={<AdminRoute />}>
          <Route element={<WorkspaceLayout />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/marketplace-approvals" element={<MarketplaceApprovalsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          {/* Seller application: authenticated customers can apply before approval */}
          <Route path="/seller/register" element={<BusinessesPage />} />

          {/* Customer storefront */}
          <Route element={<CustomerRoute />}>
            <Route element={<StorefrontLayout />}>
              <Route path="/customer" element={<CustomerHomePage />} />
              <Route path="/customer/businesses" element={<CustomerBusinessesPage />} />
              <Route path="/customer/businesses/:businessId" element={<CustomerBusinessPage />} />
              <Route path="/customer/businesses/:businessId/products/:productId" element={<CustomerProductDetailsPage />} />
              <Route path="/customer/smart-shopping" element={<SmartShoppingPage />} />
              <Route path="/customer/nutrition-ai" element={<NutritionAiPage />} />
              <Route path="/customer/cart" element={<CartPage />} />
              <Route path="/customer/checkout" element={<CheckoutPage />} />
              <Route path="/customer/payment-result" element={<PaymentResultPage />} />
              <Route path="/customer/orders" element={<CustomerOrdersPage />} />
              <Route path="/customer/subscriptions" element={<CustomerSubscriptionsPage />} />
              <Route path="/subscription/checkout" element={<SubscriptionCheckoutPage />} />
              <Route path="/customer/address" element={<CustomerAddressPage />} />
              <Route path="/customer/profile" element={<CustomerProfilePage />} />
              <Route path="/customer/health-profile" element={<CustomerHealthProfilePage />} />
              <Route path="/customer/nutrition-recipes" element={<NutritionRecipesPage />} />
            </Route>
          </Route>

          {/* Seller / staff workspace */}
          <Route element={<SellerRoute />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/businesses" element={<BusinessesPage />} />
              <Route path="/businesses/:businessId" element={<BusinessDetailsPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/procurement" element={<B2BProcurementPage />} />
              <Route path="/surplus-opportunities" element={<SurplusOpportunitiesPage />} />
              <Route path="/promotions" element={<PromotionsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/seller-ai" element={<MerchantAiPage />} />
              <Route path="/staff" element={<StaffPage />} />
              <Route path="/subscriptions" element={<SellerSubscriptionsPage />} />
              <Route path="/seller-plans" element={<SellerPlansPage />} />
              <Route path="/seller-billing" element={<SellerBillingPage />} />
            </Route>
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
