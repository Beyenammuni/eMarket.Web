
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ReportsPage from "../Pages/businesses/ReportsPage";
import LoginPage from "../Pages/auth/LoginPage";
import DashboardPage from "../Pages/dashboard/DashboardPage";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";
import CustomerLayout from "../components/layout/CustomerLayout";
import BusinessesPage from "../Pages/businesses/BusinessesPage";
import BusinessDetailsPage from "../Pages/businesses/BusinessDetailsPage";
import ProductsPage from "../Pages/products/ProductsPage";
import OrdersPage from "../Pages/orders/OrdersPage";
import InventoryPage from "../Pages/inventory/InventoryPage";
import SurplusOpportunitiesPage from "../Pages/inventory/SurplusOpportunitiesPage";
import CustomerSubscriptionsPage from "../Pages/customer/CustomerSubscriptionsPage";
import CustomerHomePage from "../Pages/customer/CustomerHomePage";
import CustomerBusinessesPage from "../Pages/customer/CustomerBusinessesPage";
import CustomerSearchPage from "../Pages/customer/CustomerSearchPage";
import CustomerProductDetailsPage from "../Pages/customer/CustomerProductDetailsPage";
import CustomerBusinessPage from "../Pages/customer/CustomerBusinessPage";
import CartPage from "../Pages/customer/CartPage";
import CustomerAddressPage from "../Pages/customer/CustomerAddressPage";
import CheckoutPage from "../Pages/payment/CheckoutPage";
import PaymentResultPage from "../Pages/customer/PaymentResultPage";
import SubscriptionCheckoutPage from "../Pages/payment/SubscriptionCheckoutPage";
import CustomerOrdersPage from "../Pages/customer/CustomerOrdersPage";
import CustomerWishlistPage from "../Pages/customer/CustomerWishlistPage";
import { useAuth } from "../auth/AuthContext";
import CustomerProfilePage from "../Pages/customer/CustomerProfilePage";
import CustomerHealthProfilePage from "../Pages/customer/CustomerHealthProfilePage";
import NutritionRecipesPage from "../Pages/customer/NutritionRecipesPage";
import SmartShoppingPage from "../Pages/customer/SmartShoppingPage";
import RegisterPage from "../Pages/auth/RegisterPage";
import ForgotPasswordPage from "../Pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "../Pages/auth/ResetPasswordPage";
import AdminDashboardPage from "../Pages/admin/AdminDashboardPage";
import MarketplaceApprovalsPage from "../Pages/admin/MarketplaceApprovalsPage";
import { Outlet } from "react-router-dom";
import SellerPlansPage from "../Pages/businesses/SellerPlansPage";
import SellerBillingPage from "../Pages/businesses/SellerBillingPage";
import MerchantAiPage from "../Pages/businesses/MerchantAiPage";
import StaffPage from "../Pages/staff/StaffPage";
import PromotionsPage from "../Pages/promotions/PromotionsPage";
import NutritionAiPage from "../Pages/nutrition-ai/NutritionAiPage";
import B2BProcurementPage from "../Pages/procurement/B2BProcurementPage";
function SuperAdminRoute() {
  const { role } = useAuth();

  if (role !== "SuperAdmin" && role !== "Admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
function CustomerRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role } = useAuth();

  if (role !== "Customer") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function SellerRoute({
  children,
}: {
  children: React.ReactNode;
}) {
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

  return children;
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
        {/* Protected routes */}
        <Route element={<SuperAdminRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/marketplace-approvals" element={<MarketplaceApprovalsPage />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute />}>
          {/* Seller application: authenticated customers can apply before approval */}
          <Route path="/seller/register" element={<BusinessesPage />} />

          {/* Customer area: no Seller Sidebar */}
          <Route
            element={
              <CustomerRoute>
                <CustomerLayout />
              </CustomerRoute>
            }
          >
            <Route
  path="/customer/nutrition-ai"
  element={<NutritionAiPage />}
/>
            <Route
              path="/customer"
              element={<CustomerHomePage />}
            />

            <Route
              path="/customer/businesses"
              element={<CustomerBusinessesPage />}
            />
            <Route
              path="/customer/search"
              element={<CustomerSearchPage />}
            />
            <Route
              path="/customer/products/:productId"
              element={<CustomerProductDetailsPage />}
            />
            <Route
              path="/customer/smart-shopping"
              element={<SmartShoppingPage />}
            />

            <Route
              path="/customer/businesses/:businessId"
              element={<CustomerBusinessPage />}
            />

            <Route
              path="/customer/address"
              element={<CustomerAddressPage />}
            />

            <Route
              path="/customer/cart"
              element={<CartPage />}
            />
            <Route
              path="/customer/wishlist"
              element={<CustomerWishlistPage />}
            />
            <Route
  path="/customer/orders"
  element={<CustomerOrdersPage />
    
  }
/><Route
  path="/customer/subscriptions"
  element={<CustomerSubscriptionsPage />}
/>
            <Route
              path="/customer/checkout"
              element={<CheckoutPage />}
            />

            <Route
              path="/customer/payment-result"
              element={<PaymentResultPage />}
            />

            <Route
              path="/subscription/checkout"
              element={<SubscriptionCheckoutPage />}
            />
            <Route
  path="/customer/profile"
  element={<CustomerProfilePage />}
/>
            <Route
              path="/customer/health-profile"
              element={<CustomerHealthProfilePage />}
            />
            <Route
              path="/customer/nutrition-recipes"
              element={<NutritionRecipesPage />}
            />
          </Route>

          {/* Seller / Admin area: with Sidebar */}
          <Route
            element={
              <SellerRoute>
                <DashboardLayout />
              </SellerRoute>
            }
          >
            <Route path="/seller-plans" element={<SellerPlansPage />} />
            <Route path="/seller-billing" element={<SellerBillingPage />} />
            <Route path="/seller-ai" element={<MerchantAiPage />} />
            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />
            <Route
              path="/promotions"
              element={<PromotionsPage />}
            />
            <Route
              path="/businesses/:businessId"
              element={<BusinessDetailsPage />}
            />

            <Route
              path="/businesses"
              element={<BusinessesPage />}
            />

            <Route
              path="/products"
              element={<ProductsPage />}
            />

            <Route
              path="/orders"
              element={<OrdersPage />}
            />

            <Route
              path="/inventory"
              element={<InventoryPage />}
            />
            <Route
              path="/procurement"
              element={<B2BProcurementPage />}
            />
            <Route
              path="/surplus-opportunities"
              element={<SurplusOpportunitiesPage />}
            />
            <Route 
  path="/reports"
  element={<ReportsPage />}
/>
            <Route
  path="/staff"
  element={<StaffPage />}
/>
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
