import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Store,
  Plus,
  X,
  Users,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { apiClient } from "../../api/client";
import BusinessBranchesPanel from "../../components/businesses/BusinessBranchesPanel";
import {
  getBusinessSubscriptions,
  cancelSubscription,
  type BusinessSubscription,
} from "../../api/subscriptions.api";
import {
  getBusinessMembers,
  addBusinessMember,
  changeBusinessMemberRole,
  updateBusiness,
   suspendBusiness,
  activateBusiness,
  setBusinessSubscriptionSupport,
  getSellerPlanFeatures,
  type SellerPlanFeatures,
  type BusinessMember,
} from "../../api/businesses.api";

import {
  getSellerDashboard,
  type SellerDashboardResponse,
} from "../../api/seller-dashboard.api";

import { getUser, type User } from "../../api/users.api";
import { getAccessToken } from "../../api/auth.storage";

import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  activateProduct,
  deactivateProduct,
  addProductStock,
  removeProductStock,
  type Product,
} from "../../api/products.api";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  activateCategory,
  createCategory,
  deactivateCategory,
  getCategories,
  updateCategory,
  type Category,
} from "../../api/categories.api";

import {
  getOrders,
  getBusinessOrder,
  startProcessing,
  shipOrder,
  cancelOrder,
  deliverOrder,
  type Order,
  type OrderDetails,
} from "../../api/orders.api";


interface BusinessDetails {
  id: string;
  name: string;
  typeId: number;
  typeName: string;
  status: string;
  createdAt: string;
  email: string;
  phoneNumber: string;
  address: string;
  city: string;
  country: string;
legalName: string;
identityNumber: string | null;
taxNumber: string | null;
taxOffice: string | null;
supportsSubscriptions: boolean;
}


function getOrderStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-green-50 text-green-700";

    case "pendingpayment":
      return "bg-yellow-50 text-yellow-700";

    case "cancelled":
      return "bg-red-50 text-red-700";

    case "processing":
      return "bg-blue-50 text-blue-700";

    case "shipped":
      return "bg-purple-50 text-purple-700";

    case "delivered":
      return "bg-green-50 text-green-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "active":
      return "bg-green-50 text-green-700";

    case "pending":
      return "bg-yellow-50 text-yellow-700";

    case "suspended":
      return "bg-red-50 text-red-700";

    case "closed":
      return "bg-gray-100 text-gray-600";

    default:
      return "bg-gray-100 text-gray-600";
  }
}
function getOrderStatusLabel(status: string) {
  switch (status) {
    case "Paid":
      return "Ödendi";
    case "Processing":
      return "Hazırlanıyor";
    case "Shipped":
      return "Kargoya Verildi";
    case "Delivered":
      return "Teslim Edildi";
    case "Cancelled":
      return "İptal Edildi";
    case "PendingPayment":
      return "Ödeme Bekliyor";
    default:
      return status;
  }
}
function getStatusLabel(status: string) {
  switch (status.toLowerCase()) {
    case "active":
      return "Aktif";

    case "pending":
      return "Beklemede";

    case "suspended":
      return "Askıya Alındı";

    case "closed":
      return "Kapalı";

    default:
      return status;
  }
}

function getRoleStyle(role: string) {
  switch (role) {
    case "Owner":
      return "bg-purple-50 text-purple-700";

    case "Manager":
      return "bg-blue-50 text-blue-700";

    case "Employee":
      return "bg-gray-100 text-gray-700";

    default:
      return "bg-gray-100 text-gray-600";
  }
}

export default function BusinessDetailsPage() {
  const { businessId } = useParams<{
    businessId: string;
  }>();
const [stockProduct, setStockProduct] =
  useState<Product | null>(null);

const [stockAction, setStockAction] =
  useState<"add" | "remove" | null>(null);

const [stockQuantity, setStockQuantity] =
  useState("");
  const navigate = useNavigate();
  const [dashboard, setDashboard] =
  useState<SellerDashboardResponse | null>(null);

  const [business, setBusiness] =
    useState<BusinessDetails | null>(null);
  const [planFeatures, setPlanFeatures] = useState<SellerPlanFeatures | null>(null);
  const [planFeaturesLoading, setPlanFeaturesLoading] = useState(true);
const [editBusinessEmail, setEditBusinessEmail] = useState("");
const [editBusinessPhoneNumber, setEditBusinessPhoneNumber] = useState("");
const [editBusinessAddress, setEditBusinessAddress] = useState("");
const [editBusinessCity, setEditBusinessCity] = useState("");
const [editBusinessCountry, setEditBusinessCountry] = useState("");
const [editBusinessLegalName, setEditBusinessLegalName] = useState("");
const [editBusinessIdentityNumber, setEditBusinessIdentityNumber] =
  useState("");
const [editBusinessTaxNumber, setEditBusinessTaxNumber] = useState("");
const [editBusinessTaxOffice, setEditBusinessTaxOffice] = useState("");

  const [subscriptionSupportLoading, setSubscriptionSupportLoading] =
  useState(false);

const handleToggleSubscriptionSupport = async () => {
  if (!business || subscriptionSupportLoading) return;

  const enabled = !business.supportsSubscriptions;

  try {
    setSubscriptionSupportLoading(true);

    await setBusinessSubscriptionSupport(business.id, enabled);

    setBusiness((current) =>
      current ? { ...current, supportsSubscriptions: enabled } : current
    );
  } catch (error) {
    console.error("Failed to update subscription support:", error);
    alert("Abonelik ayarları güncellenemedi. Lütfen tekrar deneyin.");
  } finally {
    setSubscriptionSupportLoading(false);
  }
};
const handleSaveBusiness = async () => {
  if (!business) return;

  const trimmedName = editBusinessName.trim();

  if (!trimmedName) {
    setBusinessEditError("İşletme adı boş olamaz.");
    return;
  }

  setIsSavingBusiness(true);
  setBusinessEditError("");

  try {
await updateBusiness(business.id, {
  name: trimmedName,
  type: editBusinessType,
  email: editBusinessEmail.trim(),
  phoneNumber: editBusinessPhoneNumber.trim(),
  address: editBusinessAddress.trim(),
  city: editBusinessCity.trim(),
  country: editBusinessCountry.trim(),
legalName: editBusinessLegalName.trim(),
identityNumber: editBusinessIdentityNumber.trim() || null,
taxNumber: editBusinessTaxNumber.trim() || null,
taxOffice: editBusinessTaxOffice.trim() || null,
});

setBusiness((previous) =>
  previous
    ? {
        ...previous,
        name: trimmedName,
        typeId: editBusinessType,
        email: editBusinessEmail.trim(),
        phoneNumber: editBusinessPhoneNumber.trim(),
        address: editBusinessAddress.trim(),
        city: editBusinessCity.trim(),
country: editBusinessCountry.trim(),
legalName: editBusinessLegalName.trim(),
identityNumber: editBusinessIdentityNumber.trim() || null,
taxNumber: editBusinessTaxNumber.trim() || null,
taxOffice: editBusinessTaxOffice.trim() || null,
      }
    : null
);
    setIsEditingBusiness(false);
  } catch {
    setBusinessEditError(
      "İşletme bilgileri güncellenemedi. Lütfen tekrar deneyin."
    );
  } finally {
    setIsSavingBusiness(false);
  }
};

const [isChangingBusinessStatus, setIsChangingBusinessStatus] =
  useState(false);

const [businessStatusError, setBusinessStatusError] =
  useState("");


const handleToggleBusinessStatus = async () => {
  if (!business) return;

  const isActive = business.status.toLowerCase() === "active";

  const confirmed = window.confirm(
    isActive
      ? "Sipariş alımını durdurmak istediğinize emin misiniz?"
      : "Sipariş almaya yeniden başlamak istiyor musunuz?"
  );

  if (!confirmed) return;

  setIsChangingBusinessStatus(true);
  setBusinessStatusError("");

  try {
    if (isActive) {
      await suspendBusiness(business.id);

      setBusiness((previous) =>
        previous ? { ...previous, status: "Suspended" } : null
      );
    } else if (business.status.toLowerCase() === "suspended") {
      await activateBusiness(business.id);

      setBusiness((previous) =>
        previous ? { ...previous, status: "Active" } : null
      );
    }
  } catch {
    setBusinessStatusError(
      "İşletme durumu değiştirilemedi. Lütfen tekrar deneyin."
    );
  } finally {
    setIsChangingBusinessStatus(false);
  }
};


const [isEditingBusiness, setIsEditingBusiness] = useState(false);
const [editBusinessName, setEditBusinessName] = useState("");
const [editBusinessType, setEditBusinessType] = useState<number>(1);
const [isSavingBusiness, setIsSavingBusiness] = useState(false);
const [businessEditError, setBusinessEditError] = useState("");

  const [members, setMembers] =
    useState<BusinessMember[]>([]);

    
  const [users, setUsers] =
    useState<Record<string, User>>({});

  const [changingRole, setChangingRole] =
    useState<string | null>(null);

  const [showAddMember, setShowAddMember] =
    useState(false);

  const [newMemberUserId, setNewMemberUserId] =
    useState("");

  const [addingMember, setAddingMember] =
    useState(false);

  const [memberError, setMemberError] =
    useState("");

const [products, setProducts] =
  useState<Product[]>([]);

const [productsLoading, setProductsLoading] =
  useState(false);

const [productsError, setProductsError] =
  useState("");

const [productsPage, setProductsPage] =
  useState(1);

  const [productSearch, setProductSearch] = useState("");
const [productCategoryFilter, setProductCategoryFilter] = useState("");
const [productStatusFilter, setProductStatusFilter] = useState("");

const [productPageSize, setProductPageSize] = useState(10);
const [productsPageSize] =
  useState(10);

const [productsTotalCount, setProductsTotalCount] =
  useState(0);

const [showAddProduct, setShowAddProduct] =
  useState(false);

const [editingProduct, setEditingProduct] =
  useState<Product | null>(null);

const [deletingProductId, setDeletingProductId] =
  useState<string | null>(null);

  const [productToDeactivate, setProductToDeactivate] =
  useState<Product | null>(null);

const [addingProduct, setAddingProduct] =
  useState(false);

const [productError, setProductError] =
  useState("");
  const [subscriptions, setSubscriptions] = useState<
  BusinessSubscription[]
>([]);
const [selectedSubscription, setSelectedSubscription] =
  useState<BusinessSubscription | null>(null);


const [subscriptionsLoading, setSubscriptionsLoading] =
  useState(false);

const [subscriptionsError, setSubscriptionsError] =
  useState("");
  const [subscriptionOrder, setSubscriptionOrder] =
  useState<OrderDetails | null>(null);

  const [orders, setOrders] =
    useState<Order[]>([]);

  const [ordersLoading, setOrdersLoading] =
    useState(false);

  const [ordersError, setOrdersError] =
    useState("");

    const [subscriptionOrderStatuses, setSubscriptionOrderStatuses] =
  useState<Record<string, string>>({});

  const [selectedOrder, setSelectedOrder] =
    useState<OrderDetails | null>(null);

  const [orderDetailsLoading, setOrderDetailsLoading] =
    useState(false);

  const [orderDetailsError, setOrderDetailsError] =
    useState("");

  const [newProduct, setNewProduct] =
    useState({
      name: "",
      description: "",
      price: "",
      sku: "",
      categoryId: "",
      imageUrl: "",
    });

  const [categories, setCategories] =
    useState<Category[]>([]);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [categoryToDeactivate, setCategoryToDeactivate] =
  useState<Category | null>(null);

const [categoryName, setCategoryName] = useState("");

const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
const [isEditCategoryModalOpen, setIsEditCategoryModalOpen] = useState(false);
  const [activeTab, setActiveTab] =
  useState<
    | "overview"
    | "members"
    | "products"
    | "orders"
    | "categories"
    | "subscriptions"
  >("overview");
  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

    const [subscriptionOrderActionLoading, setSubscriptionOrderActionLoading] =
  useState(false);

  const [subscriptionActionLoading, setSubscriptionActionLoading] =
  useState(false);
  
  const filteredProducts = products.filter((product) => {
  const matchesSearch =
    productSearch.trim() === "" ||
    product.name.toLowerCase().includes(productSearch.toLowerCase());



  const matchesCategory =
    productCategoryFilter === "" ||
    product.categoryId === productCategoryFilter;

  const matchesStatus =
    productStatusFilter === "" ||
    product.status === productStatusFilter;

  return matchesSearch && matchesCategory && matchesStatus;
});

  const currentUserId = (() => {
    const token = getAccessToken();

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(
        atob(token.split(".")[1])
      );

      return payload.nameid ?? payload.sub ?? null;
    } catch {
      return null;
    }
  })();

  // Load categories
  useEffect(() => { 
    if (!businessId) { return; } 
    const currentBusinessId = businessId; 
    async function loadCategories() 
    { try { const data = await 
      getCategories( currentBusinessId ); 
      setCategories(data);
        } catch (error) {
           console.error( "Categories error:", error );

         } } loadCategories(); }, 
[businessId]);
  

  // Load seller dashboard
useEffect(() => {
  if (
    !businessId ||
    activeTab !== "overview"
  ) {
    return;
  }

  async function loadDashboard() {
    try {

const data = await getSellerDashboard(30, businessId);

setDashboard(data);
    } catch (error) {
      console.error(
        "Dashboard yüklenemedi:",
        error
      );
    }
  }

  loadDashboard();
}, [businessId, activeTab]);

  // Open order details
const handleOpenOrder = async (orderId: string) => {
  if (!businessId) {
    return;
  }

  setSelectedOrder(null);
  setOrderDetailsError("");
  setOrderDetailsLoading(true);

  try {
    const data = await getBusinessOrder(
      businessId,
      orderId
    );

    setSelectedOrder(data);
  } catch (error) {
    console.error(
      "Load order details error:",
      error
    );

    setOrderDetailsError(
      "Sipariş detayları yüklenemedi."
    );
  } finally {
    setOrderDetailsLoading(false);
  }
};

const handleOpenSubscription = async (
  subscription: BusinessSubscription
) => {
  setSelectedSubscription(subscription);
  setSubscriptionOrder(null);

  if (!subscription.lastGeneratedOrderId) {
    return;
  }

  try {
    const order = await getBusinessOrder(
      subscription.businessId,
      subscription.lastGeneratedOrderId
    );

    setSubscriptionOrder(order);
  } catch (error) {
    console.error(
      "Failed to load subscription order:",
      error
    );
  }
};

const handleDeliverOrder = async (
  orderId: string
) => {
  if (!businessId) {
    return;
  }

  try {
   await deliverOrder(
  businessId,
  orderId
);
    const data = await getOrders(
      businessId
    );

    setOrders(data);

    if (selectedOrder?.id === orderId) {
      const updatedOrder =
        await getBusinessOrder(
          businessId,
          orderId
        );

      setSelectedOrder(updatedOrder);
    }
  } catch (error) {
    console.error(
      "Deliver order error:",
      error
    );

    setOrderDetailsError(
      "Sipariş teslim edilemedi."
    );
  }
};
const handleCancelOrder = async (
  orderId: string
) => {
  if (!businessId) {
    return;
  }
  const confirmed = window.confirm(
  "Bu siparişi iptal etmek istediğinize emin misiniz?"
);

if (!confirmed) {
  return;
}

  try {
    await cancelOrder(
      businessId,
      orderId
    );

    const data = await getOrders(
      businessId
    );

    setOrders(data);

    if (selectedOrder?.id === orderId) {
      const updatedOrder =
        await getBusinessOrder(
          businessId,
          orderId
        );

      setSelectedOrder(updatedOrder);
    }
  } catch (error) {
    console.error(
      "Cancel order error:",
      error
    );

    setOrderDetailsError(
      "Sipariş iptal edilemedi."
    );
  }
};
const handleStartProcessing = async (
  orderId: string
) => {
  try {
    await startProcessing(
  businessId!,
  orderId
);

    const data = await getOrders(businessId!);
    setOrders(data);

    if (selectedOrder?.id === orderId) {
      const updatedOrder =
        await getBusinessOrder(
          businessId!,
          orderId
        );

      setSelectedOrder(updatedOrder);
    }
  } catch (error) {
    console.error(
      "Start processing error:",
      error
    );

    setOrderDetailsError(
      "Sipariş işleme alınamadı."
    );
  }
};
const handleShipOrder = async (
  orderId: string
) => {
  if (!businessId) {
    return;
  }

  try {
    await shipOrder(
      businessId,
      orderId
    );

    const data = await getOrders(
      businessId
    );

    setOrders(data);

    if (selectedOrder?.id === orderId) {
      const updatedOrder =
        await getBusinessOrder(
          businessId,
          orderId
        );

      setSelectedOrder(updatedOrder);
    }
  } catch (error) {
    console.error(
      "Ship order error:",
      error
    );

    setOrderDetailsError(
      "Sipariş kargoya verilemedi."
    );
  }
};

  useEffect(() => {
    if (!businessId) {
      setPlanFeatures(null);
      setPlanFeaturesLoading(false);
      return;
    }

    let active = true;
    setPlanFeaturesLoading(true);

    getSellerPlanFeatures(businessId)
      .then(result => {
        if (active) setPlanFeatures(result);
      })
      .catch(() => {
        if (active) setPlanFeatures(null);
      })
      .finally(() => {
        if (active) setPlanFeaturesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [businessId]);

  // Load business and members
  useEffect(() => {
    async function loadBusiness() {
      try {
        const response =
          await apiClient.get<BusinessDetails>(
            `/api/businesses/${businessId}`
          );

        setBusiness(response.data);

        const membersData =
          await getBusinessMembers(
            businessId!
          );

        setMembers(membersData);

        const userEntries =
          await Promise.all(
            membersData.map(
              async (member) => {
                const user = await getUser(
                  member.userId
                );

                return [
                  member.userId,
                  user,
                ] as const;
              }
            )
          );

        setUsers(
          Object.fromEntries(userEntries)
        );
      } catch (error) {
        console.error(
          "Business details error:",
          error
        );

        setError(
          "Mağaza bilgileri yüklenemedi."
        );
      } finally {
        setLoading(false);
      }
    }

    if (businessId) {
      loadBusiness();
    }
  }, [businessId]);

  // Load orders
 useEffect(() => {
  if (
    !businessId ||
    activeTab !== "orders"
  ) {
    return;
  }

  const currentBusinessId = businessId;

  async function loadOrders() {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const data = await getOrders(
        currentBusinessId
      );

      setOrders(data);
    } catch (error) {
      console.error(
        "Load orders error:",
        error
      );

      setOrdersError(
        "Siparişler yüklenirken bir hata oluştu."
      );
    } finally {
      setOrdersLoading(false);
    }
  }

  loadOrders();
}, [businessId, activeTab]);

  // Load products
 useEffect(() => {
  if (!businessId || activeTab !== "products") {
    return;
  }

  const currentBusinessId = businessId;

  async function loadProducts() {
    try {
      setProductsLoading(true);
      setProductsError("");

      const response = await getProducts(
        currentBusinessId,
        productsPage,
        productsPageSize
      );
      setProducts(response.items);
      setProductsTotalCount(response.totalCount);
    } catch (error) {
      console.error("Products error:", error);

      setProductsError("Ürünler yüklenemedi.");
    } finally {
      setProductsLoading(false);
    }
  }

  loadProducts();
}, [
  businessId,
  activeTab,
  productsPage,
  productsPageSize,
]);

async function loadSubscriptions() {
  if (!businessId) {
    return;
  }

  setSubscriptionsLoading(true);
  setSubscriptionsError("");

  try {
    const data =
      await getBusinessSubscriptions(businessId);

    setSubscriptions(data);

    const orderStatuses: Record<string, string> = {};

    await Promise.all(
      data.map(async (subscription) => {
        if (!subscription.lastGeneratedOrderId) {
          return;
        }

        try {
          const order = await getBusinessOrder(
            businessId,
            subscription.lastGeneratedOrderId
          );

          orderStatuses[subscription.id] = order.status;
        } catch (error) {
          console.error(
            "Load subscription order status error:",
            error
          );
        }
      })
    );

    setSubscriptionOrderStatuses(orderStatuses);
  } catch (error) {
    console.error(
      "Load subscriptions error:",
      error
    );

    setSubscriptionsError(
      "Abonelikler yüklenirken bir hata oluştu."
    );
  } finally {
    setSubscriptionsLoading(false);
  }
}
  // Delete product
  async function handleDeleteProduct(
  productId: string
) {
  if (!businessId) {
    return;
  }

  const confirmed = window.confirm(
    "Bu ürünü silmek istediğinize emin misiniz?"
  );

  if (!confirmed) {
    return;
  }

  setDeletingProductId(productId);
  setProductError("");

  try {
    await deleteProduct(
      businessId,
      productId
    );

    const remainingProducts =
      products.filter(
        (product) => product.id !== productId
      );

    setProducts(remainingProducts);

    setProductsTotalCount(
      (currentTotal) =>
        Math.max(0, currentTotal - 1)
    );

    if (
      remainingProducts.length === 0 &&
      productsPage > 1
    ) {
      setProductsPage(
        (currentPage) => currentPage - 1
      );
    }
  } catch (error) {
    console.error(
      "Delete product error:",
      error
    );

    setProductError(
      "Ürün silinirken bir hata oluştu."
    );
  } finally {
    setDeletingProductId(null);
  }
}

  async function handleActivateProduct(
  productId: string
) {
  if (!businessId) {
    return;
  }

  try {
    setProductError("");

    await activateProduct(
      businessId,
      productId
    );

    const response = await getProducts(
      businessId,
      productsPage,
      productsPageSize
    );

    setProducts(response.items);
    setProductsTotalCount(response.totalCount);
  } catch (error) {
    console.error(
      "Activate product error:",
      error
    );

    setProductError(
      "Ürün aktifleştirilemedi."
    );
  }
}
async function handleStockChange() {
  
  if (
    !businessId ||
    !stockProduct ||
    !stockAction
  ) {
    return;
  }

  const quantity = Number(stockQuantity);
  if (
  stockAction === "remove" &&
  quantity > stockProduct.stockQuantity
) {
  setProductError(
    `Stok miktarı yetersiz. Mevcut stok: ${stockProduct.stockQuantity}`
  );
  return;
}
  if (!Number.isInteger(quantity) || quantity <= 0) {
    setProductError("Geçerli bir miktar girin.");
    return;
  }

  try {
    setProductError("");

    if (stockAction === "add") {
      await addProductStock(
        businessId,
        stockProduct.id,
        quantity
      );
    } else {
      await removeProductStock(
        businessId,
        stockProduct.id,
        quantity
      );
    }

    const response = await getProducts(
      businessId,
      productsPage,
      productsPageSize
    );

    setProducts(response.items);
    setProductsTotalCount(response.totalCount);

    setStockProduct(null);
    setStockAction(null);
    setStockQuantity("");
  } catch (error) {
    console.error(
      "Stock change error:",
      error
    );

    setProductError(
      stockAction === "add"
        ? "Stok eklenemedi."
        : "Stok azaltılamadı."
    );
  }
}

async function handleDeactivateProduct(
  productId: string
) {
  if (!businessId) {
    return;
  }

  try {
    setProductError("");

    await deactivateProduct(
      businessId,
      productId
    );

    const response = await getProducts(
      businessId,
      productsPage,
      productsPageSize
    );

    setProducts(response.items);
    setProductsTotalCount(response.totalCount);
  } catch (error) {
    console.error(
      "Deactivate product error:",
      error
    );

    setProductError(
      "Ürün devre dışı bırakılamadı."
    );
  }
}
const handleCreateCategory = async () => {
  const name = categoryName.trim();

  if (!name || !businessId) {
    return;
  }

  try {
    await createCategory(businessId, {
      name,
      parentCategoryId: null,
    });

    setCategoryName("");
    setIsCategoryModalOpen(false);

    const data = await getCategories(businessId);

   setCategories(data);
  } catch (error) {
    console.error("Kategori oluşturulamadı:", error);
  }
};

const handleUpdateCategory = async () => {
  const name = categoryName.trim();

  if (!name || !businessId || !editingCategoryId) {
    return;
  }

  try {
    await updateCategory(
      businessId,
      editingCategoryId,
      {
        name,
      }
    );

    setCategoryName("");
    setEditingCategoryId(null);
    setIsEditCategoryModalOpen(false);

    const data = await getCategories(businessId);

    setCategories(
      data.filter(
        (category) => category.status === "Active"
      )
    );
  } catch (error) {
    console.error(
      "Kategori güncellenemedi:",
      error
    );
  }
};
const handleDeactivateCategory = async (
  categoryId: string
) => {
  if (!businessId) {
    return;
  }

  try {
    await deactivateCategory(
      businessId,
      categoryId
    );

    const data = await getCategories(businessId);

    setCategories(
      data.filter(
        (category) => category.status === "Active"
      )
    );
  } catch (error) {
    console.error(
      "Kategori devre dışı bırakılamadı:",
      error
    );
  }
};
  // Add member
  async function handleAddMember() {
    if (
      !businessId ||
      !newMemberUserId.trim()
    ) {
      return;
    }

    const userId =
      newMemberUserId.trim();

    const guidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!guidPattern.test(userId)) {
      setMemberError(
        "Geçerli bir kullanıcı ID girin."
      );

      return;
    }

    setAddingMember(true);
    setMemberError("");

    try {
      await addBusinessMember({
        businessId,
        userId,
        role: 7,
      });

      const membersData =
        await getBusinessMembers(
          businessId
        );

      setMembers(membersData);

      const userEntries =
        await Promise.all(
          membersData.map(
            async (member) => {
              const user = await getUser(
                member.userId
              );

              return [
                member.userId,
                user,
              ] as const;
            }
          )
        );

      setUsers(
        Object.fromEntries(userEntries)
      );

      setNewMemberUserId("");
      setShowAddMember(false);
    } catch (error) {
      console.error(
        "Add member error:",
        error
      );

      setMemberError(
        "Üye eklenirken bir hata oluştu."
      );
    } finally {
      setAddingMember(false);
    }
  }

  // Save product
  async function handleSaveProduct() {
    if (!businessId) {
      return;
    }

    setProductError("");

    if (!newProduct.name.trim()) {
      setProductError(
        "Ürün adı zorunludur."
      );
      return;
    }
const sku = newProduct.sku.trim();

if (!/^[A-Za-z0-9\-_]{3,50}$/.test(sku)) {
  setProductError(
    "SKU yalnızca İngilizce harfler, rakamlar, - ve _ içerebilir ve 3-50 karakter olmalıdır."
  );
  return;
}
    if (
      !newProduct.price ||
      Number(newProduct.price) <= 0
    ) {
      setProductError(
        "Geçerli bir fiyat girin."
      );
      return;
    }

    if (!newProduct.sku.trim()) {
      setProductError(
        "SKU zorunludur."
      );
      return;
    }

    if (!newProduct.categoryId) {
      setProductError(
        "Kategori seçin."
      );
      return;
    }

    setAddingProduct(true);

    try {
      if (editingProduct) {
        await updateProduct(
          businessId,
          {
            id: editingProduct.id,
            name: newProduct.name.trim(),
            description:
              newProduct.description.trim(),
            price: Number(
              newProduct.price
            ),
            sku: newProduct.sku.trim(),
            categoryId:
              newProduct.categoryId,
            imageUrl:
              newProduct.imageUrl.trim(),
            currency: 3,
          }
        );
      } else {
        await createProduct(
          businessId,
          {
            name: newProduct.name.trim(),
            description:
              newProduct.description.trim(),
            price: Number(
              newProduct.price
            ),
            currency: 3,
            sku: newProduct.sku.trim(),
            categoryId:
              newProduct.categoryId,
            imageUrl:
              newProduct.imageUrl.trim(),
          }
        );
      }

      const response = await getProducts(
  businessId,
  productsPage,
  productsPageSize
);

setProducts(response.items);
setProductsTotalCount(response.totalCount);

      setNewProduct({
        name: "",
        description: "",
        price: "",
        sku: "",
        categoryId: "",
        imageUrl: "",
      });

      setEditingProduct(null);
      setShowAddProduct(false);
    } catch (error) {
  console.error(
    "Save product error:",
    error
  );

  if (
    axios.isAxiosError(error) &&
    error.response?.status === 409
  ) {
    setProductError(
      "Bu SKU zaten kullanılıyor."
    );
  } else {
    setProductError(
      editingProduct
        ? "Ürün güncellenirken bir hata oluştu."
        : "Ürün eklenirken bir hata oluştu."
    );
  }
} finally {
  setAddingProduct(false);
}
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />

        <div className="h-24 animate-pulse rounded-2xl bg-gray-200" />

        <div className="h-40 animate-pulse rounded-2xl bg-gray-200" />
      </div>
    );
  }

  if (error || !business) {
    return (
      <div>
        <p className="text-sm text-red-600">
          {error ||
            "Mağaza bulunamadı."}
        </p>

        <button
          type="button"
          onClick={() =>
            navigate("/businesses")
          }
          className="mt-4 cursor-pointer text-sm font-semibold text-green-600 hover:text-green-700"
        >
          Mağazalara dön
        </button>
      </div>
    );
  }

  return (
   <div className="space-y-5 sm:space-y-8">
      {/* Back */}
      <button
        type="button"
        onClick={() =>
          navigate("/businesses")
        }
        className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Mağazalara Dön
      </button>

    
     {/* Business Header */}
<div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
  <div className="p-4 sm:p-6">
    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
      {/* Business Info */}
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 sm:h-16 sm:w-16 sm:rounded-2xl">
         <Store size={24} className="sm:h-7.5 sm:w-7.5" />
        </div>

        
<div className="min-w-0 flex-1">
  <div className="flex flex-wrap items-center gap-3">
    <h1 className="truncate text-xl font-bold text-gray-900 sm:text-2xl">
      {business.name}
    </h1>

    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
        business.status
      )}`}
    >
      {getStatusLabel(business.status)}
    </span>

{(business.status.toLowerCase() === "active" ||
  business.status.toLowerCase() === "suspended") && (
  <button
    type="button"
    onClick={() => void handleToggleBusinessStatus()}
    disabled={isChangingBusinessStatus}
    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition disabled:opacity-50 ${
      business.status.toLowerCase() === "active"
        ? "border-red-200 text-red-700 hover:bg-red-50"
        : "border-green-200 text-green-700 hover:bg-green-50"
    }`}
  >
    {isChangingBusinessStatus
      ? "İşleniyor..."
      : business.status.toLowerCase() === "active"
        ? "Sipariş Alımını Durdur"
        : "Sipariş Alımını Başlat"}
  </button>
)}
{businessStatusError && (
  <p className="mt-2 text-sm text-red-600">
    {businessStatusError}
  </p>
)}
    {!isEditingBusiness && (
      <button
        type="button"
        onClick={() => {
          setEditBusinessName(business.name);
          setEditBusinessType(business.typeId);
          setBusinessEditError("");
          setIsEditingBusiness(true);
          setEditBusinessEmail(business.email);
          setEditBusinessPhoneNumber(business.phoneNumber);
          setEditBusinessCountry(business.country);
          setEditBusinessAddress(business.address);
          setEditBusinessCity(business.city);
          setEditBusinessLegalName(business.legalName);
setEditBusinessIdentityNumber(business.identityNumber ?? "");
setEditBusinessTaxNumber(business.taxNumber ?? "");
setEditBusinessTaxOffice(business.taxOffice ?? "");
        }}
        className="rounded-lg border cursor-pointer border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
      >
        İşletmeyi Düzenle
      </button>
    )}
  </div>

  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-500">
    <span>{business.typeName}</span>

    <span className="hidden text-gray-300 sm:inline">•</span>

    <span className="inline-flex items-center gap-1.5">
      <CalendarDays size={15} />
      {new Date(business.createdAt).toLocaleDateString("tr-TR")}
    </span>
  </div>

  {isEditingBusiness && (
    <div className="mt-5 max-w-xl rounded-xl border border-gray-200 bg-white p-4">
      <h2 className="mb-4 text-base font-semibold text-gray-900">
        İşletme Bilgilerini Düzenle
      </h2>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void handleSaveBusiness();
        }}
        className="space-y-4"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            İşletme Adı
          </label>
          <input
            type="text"
            value={editBusinessName}
            onChange={(event) => setEditBusinessName(event.target.value)}
            maxLength={200}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            İşletme Türü
          </label>
          <select
            value={editBusinessType}
            onChange={(event) =>
              setEditBusinessType(Number(event.target.value))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          >
            
<option value={1}>Market / Bakkal</option>
<option value={2}>Süpermarket</option>
<option value={3}>Fırın</option>
<option value={4}>Restoran</option>
<option value={5}>Eczane</option>
<option value={6}>Kozmetik</option>
<option value={7}>Elektronik</option>
<option value={8}>Giyim</option>
<option value={9}>Ev ve Mobilya</option>
<option value={10}>Kasap</option>
<option value={11}>Balık Pazarı</option>
<option value={12}>Meyve ve Sebze</option>
<option value={13}>Kafe</option>
<option value={14}>Tatlı ve Pastane</option>
<option value={15}>Pet Shop</option>
<option value={16}>Kitapçı</option>
<option value={17}>Kuyumcu</option>
<option value={18}>Spor ve Fitness</option>
<option value={19}>Çiçek ve Hediye</option>
<option value={20}>Diğer</option>
          </select>
        </div>
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      E-posta
    </label>
    <input
      type="email"
      value={editBusinessEmail}
      onChange={(e) => setEditBusinessEmail(e.target.value)}
      required
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      Telefon
    </label>
    <input
      type="tel"
      value={editBusinessPhoneNumber}
      onChange={(e) => setEditBusinessPhoneNumber(e.target.value)}
      required
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>

  <div className="sm:col-span-2">
    <label className="mb-1 block text-sm font-medium text-gray-700">
      Adres
    </label>
    <input
      type="text"
      value={editBusinessAddress}
      onChange={(e) => setEditBusinessAddress(e.target.value)}
      required
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      Şehir
    </label>
    <input
      type="text"
      value={editBusinessCity}
      onChange={(e) => setEditBusinessCity(e.target.value)}
      required
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      Ülke
    </label>
    <input
      type="text"
      value={editBusinessCountry}
      onChange={(e) => setEditBusinessCountry(e.target.value)}
      required
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      Yasal Unvan
    </label>
    <input
      type="text"
      value={editBusinessLegalName}
      onChange={(e) => setEditBusinessLegalName(e.target.value)}
      required
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      T.C. Kimlik No
    </label>
    <input
      type="text"
      value={editBusinessIdentityNumber}
      onChange={(e) => setEditBusinessIdentityNumber(e.target.value)}
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      Vergi Numarası
    </label>
    <input
      type="text"
      value={editBusinessTaxNumber}
      onChange={(e) => setEditBusinessTaxNumber(e.target.value)}
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      Vergi Dairesi
    </label>
    <input
      type="text"
      value={editBusinessTaxOffice}
      onChange={(e) => setEditBusinessTaxOffice(e.target.value)}
      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
    />
  </div>
</div>
        {businessEditError && (

          <p className="text-sm text-red-600">{businessEditError}</p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setIsEditingBusiness(false);
              setBusinessEditError("");
            }}
            disabled={isSavingBusiness}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            İptal
          </button>


          <button
            type="submit"
            disabled={isSavingBusiness}
            className="rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
          >
            {isSavingBusiness ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </form>
    </div>
  )}
</div>

      </div>

      {/* Business ID */}
      <div className="hidden rounded-xl bg-gray-50 px-4 py-3 lg:block">
        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
          Mağaza ID
        </p>

        <p className="mt-1 max-w-220px truncate text-xs font-medium text-gray-600">
          {business.id}
        </p>
      </div>
    </div>
  </div>
</div>

      {planFeaturesLoading ? (
        <div className="border border-gray-200 bg-white p-5 text-sm text-gray-500">Şube erişimi kontrol ediliyor…</div>
      ) : planFeatures?.branches.management ? (
        <BusinessBranchesPanel businessId={businessId!} />
      ) : (
        <section className="flex flex-col gap-4 border border-[#E7D9B9] bg-[#FFFCF5] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#9B6A24]">PAZORA PRO</p>
            <h2 className="mt-1 font-semibold text-[#173C2B]">Şube yönetimi</h2>
            <p className="mt-1 text-sm text-[#718579]">Birden fazla mağaza şubesini yönetmek için PRO planını etkinleştirin.</p>
          </div>
          <Link to="/seller-plans" className="inline-flex items-center justify-center bg-[#176B45] px-4 py-2.5 text-sm font-semibold text-white">PRO planını incele</Link>
        </section>
      )}

      {/* Tabs */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <nav className="flex overflow-x-auto">
          {(
           [
  ["overview", "Genel Bakış", Store],
  ["members", "Üyeler", Users],
  ["products", "Ürünler", Store],
  ["categories", "Kategoriler", Store],
  ["orders", "Siparişler", CalendarDays],
  ["subscriptions", "Abonelikler", CalendarDays],
] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
  setActiveTab(tab);

  if (tab === "subscriptions" && planFeatures?.subscriptions.management) {
    loadSubscriptions();
  }
}}
              className={`cursor-pointer border-b-2 px-5 py-4 text-sm font-medium transition ${
                activeTab === tab
                  ? "border-green-600 font-semibold text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              {label}
              {tab === "subscriptions" && !planFeatures?.subscriptions.management && <span className="ml-2 bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-700">PRO</span>}
            </button>
          ))}
        </nav>
      </div>

{/* Overview */}
{activeTab === "overview" && (
  <div className="space-y-5 sm:space-y-6">
    {/* Store welcome */}
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <Store size={23} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Mağaza Yönetimi</p>
            <h2 className="mt-1 wrap-break-word text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">{business?.name}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">Satışlarınızı, siparişlerinizi ve mağaza performansınızı tek bir yerden takip edin.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold ${business?.status?.toLowerCase() === "active" ? "border-green-200 bg-green-50 text-green-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
            <span className={`h-2 w-2 rounded-full ${business?.status?.toLowerCase() === "active" ? "bg-green-500" : "bg-amber-500"}`} />
            {getStatusLabel(business?.status ?? "")}
          </span>
         <button
  type="button"
  onClick={handleToggleSubscriptionSupport}
  disabled={subscriptionSupportLoading}
  aria-pressed={business?.supportsSubscriptions ?? false}
  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
    business?.supportsSubscriptions
      ? "border-green-200 bg-green-50 text-green-800 hover:bg-green-100"
      : "border-gray-200 bg-white text-gray-700 hover:border-green-200 hover:bg-green-50"
  }`}
>
  <span
    className={`h-2 w-2 rounded-full ${
      business?.supportsSubscriptions ? "bg-green-500" : "bg-gray-400"
    }`}
  />
  {subscriptionSupportLoading
    ? "Güncelleniyor..."
    : business?.supportsSubscriptions
      ? "Abonelikler Aktif"
      : "Abonelikleri Etkinleştir"}
</button>

<button
  type="button"
  onClick={() => setActiveTab("orders")}
  className="rounded-xl cursor-pointer bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2"
>
  Siparişleri Gör
</button>
        </div>
      </div>
      <div className="grid grid-cols-1 border-t border-gray-100 bg-gray-50/70 sm:grid-cols-3">
        <div className="px-5 py-3.5 sm:px-7"><p className="text-xs font-medium text-gray-500">Mağaza Türü</p><p className="mt-1 text-sm font-semibold text-gray-800">{business?.typeName || "—"}</p></div>
        <div className="border-t border-gray-100 px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-7"><p className="text-xs font-medium text-gray-500">Oluşturulma Tarihi</p><p className="mt-1 text-sm font-semibold text-gray-800">{business?.createdAt ? new Date(business.createdAt).toLocaleDateString("tr-TR") : "—"}</p></div>
        <div className="border-t border-gray-100 px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-7"><p className="text-xs font-medium text-gray-500">Mağaza Üyeleri</p><p className="mt-1 text-sm font-semibold text-gray-800">{members.length} kullanıcı</p></div>
      </div>
    </section>

    {/* Performance cards */}
    <section>
      <div className="mb-3"><h3 className="text-base font-bold text-gray-900">Performans Özeti</h3><p className="mt-1 text-sm text-gray-500">Son 30 günlük mağaza verileri</p></div>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-green-200">
          <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-gray-500">Toplam Gelir</p><p className="mt-2 text-2xl font-bold tracking-tight text-gray-950">{Number(dashboard?.totalRevenue ?? 0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})} ₺</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-lg font-bold text-green-700">₺</span></div>
          <div className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">Bugün <span className="font-semibold text-gray-800">{Number(dashboard?.revenueToday ?? 0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})} ₺</span></div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-blue-200">
          <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-gray-500">Toplam Sipariş</p><p className="mt-2 text-2xl font-bold tracking-tight text-gray-950">{dashboard?.totalOrders ?? 0}</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-700">#</span></div>
          <div className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">Bugün <span className="font-semibold text-gray-800">{dashboard?.ordersToday ?? 0} sipariş</span></div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-purple-200">
          <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-gray-500">Ürünler</p><p className="mt-2 text-2xl font-bold tracking-tight text-gray-950">{dashboard?.totalProducts ?? 0}</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700"><Store size={20}/></span></div>
          <div className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">Aktif <span className="font-semibold text-gray-800">{dashboard?.activeProducts ?? 0} ürün</span></div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-amber-200">
          <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-gray-500">Ödeme Bekliyor</p><p className="mt-2 text-2xl font-bold tracking-tight text-gray-950">{dashboard?.pendingPaymentOrders ?? 0}</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><CalendarDays size={20}/></span></div>
          <div className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">Kontrol edilmesi gereken siparişler</div>
        </div>
      </div>
    </section>

    {/* Analytics */}
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 xl:col-span-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h3 className="text-base font-bold text-gray-900">Gelir Trendi</h3><p className="mt-1 text-sm text-gray-500">Son 30 günlük gelir hareketleri</p></div><div className="rounded-xl bg-green-50 px-3.5 py-2"><p className="text-[11px] font-medium text-green-700">Toplam Gelir</p><p className="mt-0.5 text-sm font-bold text-green-800">{Number(dashboard?.totalRevenue ?? 0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})} ₺</p></div></div>
        <div className="mt-5 h-64 sm:h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={dashboard?.revenueTrend ?? []} margin={{top:8,right:8,left:-18,bottom:0}}>
          <CartesianGrid stroke="#e5e7eb" strokeDasharray="4 4" vertical={false}/>
          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize:11,fill:"#6b7280"}} tickFormatter={(value)=>(new Date(String(value))).toLocaleDateString("tr-TR",{day:"2-digit",month:"short"})}/>
          <YAxis axisLine={false} tickLine={false} tick={{fontSize:11,fill:"#6b7280"}}/>
          <Tooltip contentStyle={{borderRadius:12,border:"1px solid #e5e7eb",boxShadow:"0 8px 24px rgba(15,23,42,0.08)"}} labelFormatter={(value)=>new Date(String(value)).toLocaleDateString("tr-TR")} formatter={(value)=>`${Number(value).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})} ₺`}/>
          <Line type="monotone" dataKey="revenue" name="Gelir" stroke="#15803d" strokeWidth={2.5} dot={false} activeDot={{r:5,strokeWidth:0}}/>
        </LineChart></ResponsiveContainer></div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3"><div><h3 className="text-base font-bold text-gray-900">Sipariş Durumu</h3><p className="mt-1 text-sm text-gray-500">Siparişlerin güncel dağılımı</p></div><button type="button" onClick={()=>setActiveTab("orders")} className="shrink-0 text-xs font-semibold text-green-700 hover:text-green-800">Tümünü gör</button></div>
        <div className="mt-5 space-y-4">
          {([
            ["Ödeme Bekliyor",dashboard?.pendingPaymentOrders ?? 0,"bg-amber-500","bg-amber-50","text-amber-800"],
            ["Ödendi",dashboard?.paidOrders ?? 0,"bg-blue-500","bg-blue-50","text-blue-800"],
            ["Hazırlanıyor",dashboard?.processingOrders ?? 0,"bg-purple-500","bg-purple-50","text-purple-800"],
            ["Kargoda",dashboard?.shippedOrders ?? 0,"bg-indigo-500","bg-indigo-50","text-indigo-800"],
            ["Teslim Edildi",dashboard?.deliveredOrders ?? 0,"bg-green-500","bg-green-50","text-green-800"],
            ["İptal Edildi",dashboard?.cancelledOrders ?? 0,"bg-red-500","bg-red-50","text-red-800"],
          ] as const).map(([label,count,barColor,badgeBg,badgeText])=>{const total=Math.max(Number(dashboard?.totalOrders ?? 0),1);const percentage=Math.min(100,(Number(count)/total)*100);return <div key={label}><div className="mb-2 flex items-center justify-between gap-3"><span className="text-sm text-gray-600">{label}</span><span className={`rounded-lg px-2 py-1 text-xs font-bold ${badgeBg} ${badgeText}`}>{count}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-gray-100"><div className={`h-full rounded-full ${barColor}`} style={{width:`${percentage}%`}}/></div></div>;})}
        </div>
      </section>
    </div>

    {/* Store details */}
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3"><div><h3 className="text-base font-bold text-gray-900">Mağaza Bilgileri</h3><p className="mt-1 text-sm text-gray-500">Mağazanızın temel bilgileri</p></div><Store className="h-5 w-5 text-gray-400"/></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {([["Mağaza Adı",business?.name],["Mağaza Türü",business?.typeName],["Durum",getStatusLabel(business?.status ?? "")],["Oluşturulma Tarihi",business?.createdAt ? new Date(business.createdAt).toLocaleDateString("tr-TR") : "—"]] as const).map(([label,value])=><div key={label} className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
        <p className="text-xs font-medium text-gray-500">{label}</p><p className="mt-2 wrap-break-word text-sm font-semibold text-gray-900">{value || "—"}</p></div>)}
      </div>
    </section>

    {/* Quick actions */}
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="mb-4"><h3 className="text-base font-bold text-gray-900">Hızlı İşlemler</h3><p className="mt-1 text-sm text-gray-500">Sık kullandığınız işlemlere hızlıca ulaşın</p></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {([
          ["products","Ürün Ekle / Yönet","Ürün kataloğunuzu güncelleyin",Plus,"bg-green-50 text-green-700","hover:border-green-200 hover:bg-green-50/60"],
          ["orders","Siparişleri Yönet","Siparişleri görüntüleyin",CalendarDays,"bg-blue-50 text-blue-700","hover:border-blue-200 hover:bg-blue-50/60"],
          ["members","Üye Yönetimi","Ekip ve erişimleri yönetin",Users,"bg-purple-50 text-purple-700","hover:border-purple-200 hover:bg-purple-50/60"],
          ["categories","Kategoriler","Ürün gruplarını düzenleyin",Store,"bg-amber-50 text-amber-700","hover:border-amber-200 hover:bg-amber-50/60"],
        ] as const).map(([tab,title,description,Icon,iconStyle,hoverStyle])=><button key={tab} type="button" onClick={()=>setActiveTab(tab)} className={`flex items-center gap-3 rounded-xl border border-gray-200 p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 ${hoverStyle}`}><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}><Icon size={19}/></span><span className="min-w-0"><span className="block text-sm font-semibold text-gray-900">{title}</span><span className="mt-1 block text-xs leading-5 text-gray-500">{description}</span></span></button>)}
      </div>
    </section>

    {/* Recent orders */}
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><h3 className="text-base font-bold text-gray-900">Son Siparişler</h3><p className="mt-1 text-sm text-gray-500">Mağazanızdaki en son siparişler</p></div><button type="button" onClick={()=>setActiveTab("orders")} className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-3.5 py-2 text-sm font-semibold text-gray-700 transition hover:border-green-200 hover:bg-green-50 hover:text-green-800">Tüm Siparişler</button></div>
      {dashboard?.recentOrders?.length ? <div className="overflow-x-auto"><table className="w-full min-w-155 text-sm"><thead className="bg-gray-50/80 text-left"><tr><th className="px-5 py-3 text-xs font-semibold text-gray-500 sm:px-6">Sipariş</th><th className="px-5 py-3 text-xs font-semibold text-gray-500 sm:px-6">Tutar</th><th className="px-5 py-3 text-xs font-semibold text-gray-500 sm:px-6">Durum</th><th className="px-5 py-3 text-xs font-semibold text-gray-500 sm:px-6">Tarih</th></tr></thead><tbody className="divide-y divide-gray-100">{dashboard.recentOrders.map(order=><tr key={order.orderId} className="transition hover:bg-gray-50/70"><td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900 sm:px-6">#{order.orderId.slice(0,8)}</td><td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900 sm:px-6">{Number(order.totalAmount).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})} ₺</td><td className="whitespace-nowrap px-5 py-4 sm:px-6"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getOrderStatusStyle(order.status)}`}>{getOrderStatusLabel(order.status)}</span></td><td className="whitespace-nowrap px-5 py-4 text-gray-500 sm:px-6">{new Date(order.createdAt).toLocaleDateString("tr-TR")}</td></tr>)}</tbody></table></div> : <div className="px-5 pb-6 sm:px-6"><div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-4 text-center"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-400 shadow-sm"><CalendarDays size={20}/></span><p className="mt-3 text-sm font-semibold text-gray-800">Henüz sipariş bulunmuyor</p><p className="mt-1 text-sm text-gray-500">Yeni siparişler burada görüntülenecek.</p></div></div>}
    </section>
  </div>
)}
      {/* Members */}
      {activeTab === "members" && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
         <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <Users size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Üyeler
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Mağazada yetkili kullanıcılar ve rolleri
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMemberError("");
                setShowAddMember(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
            >
              <Plus size={16} />
              Üye Ekle
            </button>
          </div>

          {/* Add Member */}
          {showAddMember && (
            <div className="mb-4 mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-3 sm:p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">
                  Çalışan Ekle
                </h3>

                <button
                  type="button"
                  onClick={() => {
                    setShowAddMember(false);
                    setMemberError("");
                    setNewMemberUserId("");
                  }}
                  className="cursor-pointer text-gray-400 transition hover:text-gray-700"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-4">
                <label className="text-sm font-medium text-gray-700">
                  Kullanıcı ID
                </label>

                <input
                  type="text"
                  value={newMemberUserId}
                  onChange={(event) =>
                    setNewMemberUserId(
                      event.target.value
                    )
                  }
                  placeholder="Kullanıcı UUID"
                  className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />
              </div>

              {memberError && (
                <p className="mt-3 text-sm text-red-600">
                  {memberError}
                </p>
              )}

              <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddMember(false);
                    setMemberError("");
                    setNewMemberUserId("");
                  }}
                  className="cursor-pointer rounded-xl px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-white"
                >
                  İptal
                </button>

                <button
                  type="button"
                  onClick={handleAddMember}
                  disabled={
                    addingMember ||
                    !newMemberUserId.trim()
                  }
                  className="cursor-pointer rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {addingMember
                    ? "Ekleniyor..."
                    : "Ekle"}
                </button>
              </div>
            </div>
          )}

          {/* Members List */}
          <div className="mt-5 space-y-3">
            {members.map((member) => (
              <div
                key={member.userId}
               className="flex flex-col gap-3 rounded-xl bg-gray-50 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {users[member.userId]
                      ?.fullName ??
                      "Kullanıcı"}
                  </p>

                  <p className="mt-1 truncate text-xs text-gray-400">
                    {users[member.userId]
                      ?.email ??
                      "E-posta yükleniyor..."}
                  </p>

                  {member.role !== "Owner" &&
                    member.userId !==
                      currentUserId && (
                      <select
                        value={member.role}
                        disabled={
                          changingRole ===
                          member.userId
                        }
                        onChange={async (
                          event
                        ) => {
                          if (!businessId) {
                            return;
                          }

                          const newRole =
                            event.target.value ===
                            "Manager"
                              ? 2
                              : 7;

                          try {
                            setChangingRole(
                              member.userId
                            );

                            await changeBusinessMemberRole(
                              businessId,
                              member.userId,
                              newRole
                            );

                            const updatedMembers =
                              await getBusinessMembers(
                                businessId
                              );

                            setMembers(
                              updatedMembers
                            );
                          } catch {
                            setMemberError(
                              "Üye rolü değiştirilemedi."
                            );
                          } finally {
                            setChangingRole(
                              null
                            );
                          }
                        }}
                        className="mt-2 rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs outline-none focus:border-green-500"
                      >
                        <option value="Manager">
                          Müdür
                        </option>

                        <option value="Employee">
                          Personel
                        </option>
                      </select>
                    )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${getRoleStyle(
                      member.role
                    )}`}
                  >
                    {member.role}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      member.isActive
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {member.isActive
                      ? "Aktif"
                      : "Pasif"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


      {/* Products */}
      {activeTab === "products" && (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Ürünler
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Bu mağazanın ürünlerini yönetin.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setProductError("");
                setEditingProduct(null);

                setNewProduct({
                  name: "",
                  description: "",
                  price: "",
                  sku: "",
                  categoryId: "",
                  imageUrl: "",
                });

                setShowAddProduct(true);
              }}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <Plus size={17} />
              Ürün Ekle
            </button>
          </div>
<div className="mt-4 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 lg:grid-cols-4">
  <input
    type="text"
    placeholder="Ürün ara..."
    value={productSearch}
    onChange={(e) => setProductSearch(e.target.value)}
    className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
  />

  <select
    value={productCategoryFilter}
    onChange={(e) => setProductCategoryFilter(e.target.value)}
    className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
  >
    <option value="">Tüm kategoriler</option>

    {categories.map((category) => (
      <option key={category.id} value={category.id}>
        {category.name}
      </option>
    ))}
  </select>

 
  <select
    value={productPageSize}
    onChange={(e) => {
      setProductPageSize(Number(e.target.value));
      setProductsPage(1);
    }}
    className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
  >
    <option value={10}>10 ürün</option>
    <option value={20}>20 ürün</option>
    <option value={50}>50 ürün</option>
  </select>

  <button
    type="button"
    onClick={() => {
      setProductSearch("");
      setProductCategoryFilter("");
      setProductStatusFilter("");
      setProductsPage(1);
    }}
    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
  >
    Filtreleri Temizle
  </button>
</div>
          {/* Product Form */}
          {showAddProduct && (
            <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-3 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {editingProduct
                      ? "Ürünü Düzenle"
                      : "Yeni Ürün Ekle"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {editingProduct
                      ? "Ürün bilgilerini güncelleyin."
                      : "Mağazanıza yeni bir ürün ekleyin."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowAddProduct(false);
                    setEditingProduct(null);
                    setProductError("");
                  }}
                  className="cursor-pointer text-sm font-medium text-gray-500 hover:text-gray-900"
                >
                  İptal
                </button>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {/* Ürün Adı */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Ürün Adı
                  </label>

                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(event) =>
                      setNewProduct({
                        ...newProduct,
                        name: event.target.value,
                      })
                    }
                    placeholder="Örn. Parol"
                    className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                {/* SKU */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    SKU
                  </label>

                  <input
                    type="text"
                    value={newProduct.sku}
                    onChange={(event) =>
                      setNewProduct({
                        ...newProduct,
                        sku: event.target.value,
                      })
                    }
                    placeholder="Örn. PAROL-500"
                    className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                {/* Fiyat */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Fiyat (₺)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newProduct.price}
                    onChange={(event) =>
                      setNewProduct({
                        ...newProduct,
                        price: event.target.value,
                      })
                    }
                    placeholder="0.00"
                    className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                {/* Kategori */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Kategori
                  </label>
                    
                  <select
                    value={
                      newProduct.categoryId
                    }
                    onChange={(event) =>
                      setNewProduct({
                        ...newProduct,
                        categoryId:
                          event.target.value,
                      })
                    }
                    className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  >
                    <option value="">
                      Kategori seçin
                    </option>

                    {categories
  .filter(
    (category) =>
      category.status === "Active"
  )
  .map(
    (category) => (
                        <option
                          key={category.id}
                          value={category.id}
                        >
                          {category.name}
                        </option>
                      )
                    )}
                  </select>
                </div>

                {/* Açıklama */}
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-700">
                    Açıklama
                  </label>

                  <textarea
                    rows={4}
                    value={
                      newProduct.description
                    }
                    onChange={(event) =>
                      setNewProduct({
                        ...newProduct,
                        description:
                          event.target.value,
                      })
                    }
                    placeholder="Ürün açıklaması"
                    className="mt-2 w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                {/* Image URL */}
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-700">
                    Görsel URL
                  </label>

                  <input
                    type="url"
                    value={
                      newProduct.imageUrl
                    }
                    onChange={(event) =>
                      setNewProduct({
                        ...newProduct,
                        imageUrl:
                          event.target.value,
                      })
                    }
                    placeholder="https://..."
                    className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              {productError && (
                <p className="mt-4 text-sm text-red-600">
                  {productError}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddProduct(false);
                    setEditingProduct(null);
                    setProductError("");
                  }}
                  className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
                >
                  İptal
                </button>

                <button
                  type="button"
                  onClick={handleSaveProduct}
                  disabled={addingProduct}
                  className="cursor-pointer rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {addingProduct
                    ? "Kaydediliyor..."
                    : editingProduct
                      ? "Güncelle"
                      : "Kaydet"}
                </button>
              </div>
            </div>
          )}

          {/* Products Loading */}
          {productsLoading && (
            <div className="mt-6 rounded-xl bg-gray-50 px-6 py-10 text-center">
              <p className="text-sm text-gray-500">
                Ürünler yükleniyor...
              </p>
            </div>
          )}

          {/* Products Error */}
          {productsError &&
            !productsLoading && (
              <div className="mt-6 rounded-xl bg-red-50 px-6 py-4 text-center">
                <p className="text-sm text-red-600">
                  {productsError}
                </p>
              </div>
            )}

          {/* Empty */}
          {!productsLoading &&
            !productsError &&
            products.length === 0 && (
              <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                <Store
                  size={30}
                  className="mx-auto text-gray-400"
                />

                <p className="mt-3 text-sm font-medium text-gray-700">
                  Henüz ürün bulunmuyor.
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Bu mağazaya ürün eklediğinizde
                  burada görünecek.
                </p>
              </div>
            )}

          {/* Products List */}
          
          {!productsLoading &&
            !productsError &&
            
            products.length > 0 && (
              
              
              <div className="mt-6 space-y-3">
                
                {filteredProducts.map((product) => (
                  
                    <div
                      key={product.id}
                      className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        {product.imageUrl ? (
                          <img
                            src={
                              product.imageUrl
                            }
                            alt={product.name}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                            <Store size={22} />
                            
                          </div>
                        )}
                        

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {product.name}
                          </p>
                           <p className="mt-1 text-xs text-gray-500">
  Kategori:{" "}
  {categories.find(
    (category) =>
      category.id === product.categoryId
  )?.name ?? "—"}
</p>
                          <p className="mt-1 text-xs text-gray-500">
                            Stok:{" "}
                            {
                              product.stockQuantity
                            }
                          </p>
                          
                        </div>
                        
                      </div>

                     <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0 sm:gap-3">
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-900">
                            {product.price.toFixed(
                              2
                            )}{" "}
                            ₺
                          </p>

                        <p className="mt-1 text-xs text-gray-500">
  {product.status === "Active"
    ? "Aktif"
    : product.status === "Draft"
      ? "Taslak"
      : product.status === "Inactive"
        ? "Pasif"
        : "Arşivlendi"}
</p>
                        </div>
                        
<button
  type="button"
  
  onClick={() => {
    setStockProduct(product);
    setStockAction("add");
    setStockQuantity("");
     setProductError("");
  }}
  className="cursor-pointer rounded-lg border border-green-200 bg-white px-3 py-2 text-xs font-semibold text-green-600 transition hover:bg-green-50"
>
  + Stok Ekle
</button>


<button
  type="button"
  onClick={() => {
    setStockProduct(product);
    setStockAction("remove");
    setStockQuantity("");
     setProductError("");
  }}
  className="cursor-pointer rounded-lg border border-orange-200 bg-white px-3 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
>
  − Stok Azalt
</button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!businessId) {
                              return;
                            }

                            try {
                              setProductError(
                                ""
                              );

                              const productDetails =
                                await getProduct(
                                  businessId,
                                  product.id
                                );

                              setEditingProduct(
                                productDetails
                              );

                              setNewProduct({
                                name:
                                  productDetails.name,
                                description:
                                  productDetails.description,
                                price:
                                  productDetails.price.toString(),
                                sku:
                                  productDetails.sku,
                                categoryId:
                                  productDetails.categoryId,
                                imageUrl:
                                  productDetails.imageUrl ??
                                  "",
                              });

                              setShowAddProduct(
                                true
                              );
                            } catch (error) {
                              console.error(
                                "Get product details error:",
                                error
                              );

                              setProductError(
                                "Ürün bilgileri yüklenemedi."
                              );
                            }
                          }}
                          className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-green-500 hover:text-green-600"
                        >
                          Düzenle
                        </button>
                          {product.status === "Active" && (
  <button
    type="button"
    onClick={() =>
  setProductToDeactivate(product)
}
    className="cursor-pointer rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
  >
    Devre Dışı Bırak
  </button>
)}

{(product.status === "Draft" ||
  product.status === "Inactive") && (
  <button
    type="button"
    onClick={() =>
      handleActivateProduct(
        product.id
      )
    }
    className="cursor-pointer rounded-lg border border-green-200 bg-white px-3 py-2 text-xs font-semibold text-green-600 transition hover:bg-green-50"
  >
    Aktifleştir
  </button>
)}
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProduct(
                              product.id
                            )
                          }
                          disabled={
                            deletingProductId ===
                            product.id
                          }
                          className="cursor-pointer rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingProductId ===
                          product.id
                            ? "Siliniyor..."
                            : "Sil"}
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
            {/* Products Pagination */}
{!productsLoading &&
  !productsError &&
  productsTotalCount > productsPageSize && (
    <div className="mt-6 flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-gray-500">
        Sayfa {productsPage} /{" "}
        {Math.ceil(productsTotalCount / productsPageSize)}
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={productsPage === 1}
          onClick={() =>
            setProductsPage((page) => page - 1)
          }
          className="rounded-lg cursor-pointer border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Önceki
        </button>

        <button
          type="button"
          disabled={
            productsPage >=
            Math.ceil(
              productsTotalCount / productsPageSize
            )
          }
          onClick={() =>
            setProductsPage((page) => page + 1)
          }
          className="rounded-lg cursor-pointer border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Sonraki
        </button>
      </div>
    </div>
  )}
        </div>
      )}

{productToDeactivate && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-4 shadow-xl sm:rounded-2xl sm:p-6">
      <h2 className="text-lg font-semibold text-gray-900">
        Ürünü Devre Dışı Bırak
      </h2>

      <p className="mt-2 text-sm text-gray-600">
        <span className="font-medium text-gray-900">
          {productToDeactivate.name}
        </span>{" "}
        ürününü devre dışı bırakmak istediğinizden emin misiniz?
      </p>

      {productError && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {productError}
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={() => {
            setProductToDeactivate(null);
            setProductError("");
          }}
          className="cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Vazgeç
        </button>

        <button
          type="button"
          onClick={async () => {
            await handleDeactivateProduct(
              productToDeactivate.id
            );
            setProductToDeactivate(null);
          }}
          className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
        >
          Devre Dışı Bırak
        </button>
      </div>
    </div>
  </div>
)}
{stockProduct && stockAction && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 className="text-lg font-semibold text-gray-900">
        {stockAction === "add"
          ? "Stok Ekle"
          : "Stok Azalt"}
      </h2>

      <p className="mt-2 text-sm text-gray-600">
        <span className="font-medium text-gray-900">
          {stockProduct.name}
        </span>{" "}
        ürününün stok miktarını{" "}
        {stockAction === "add"
          ? "artır"
          : "azalt"}
        .
      </p>

      <div className="mt-5">
        <label className="text-sm font-medium text-gray-700">
          Miktar
        </label>

        <input
          type="number"
          min="1"
          value={stockQuantity}
          onChange={(event) =>
            setStockQuantity(event.target.value)
          }
          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
          placeholder="Miktar girin"
        />
      </div>

      {productError && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {productError}
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={() => {
            setStockProduct(null);
            setStockAction(null);
            setStockQuantity("");
            setProductError("");
          }}
          className="cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Vazgeç
        </button>

        <button
          type="button"
          onClick={handleStockChange}
          className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-white transition ${
            stockAction === "add"
              ? "bg-green-600 hover:bg-green-700"
              : "bg-orange-600 hover:bg-orange-700"
          }`}
        >
          {stockAction === "add"
            ? "Stok Ekle"
            : "Stok Azalt"}
        </button>
      </div>
    </div>
  </div>
)}
{activeTab === "categories" && (
 <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
    <h2 className="text-lg font-semibold text-gray-900">
      Kategoriler
    </h2>

    <p className="mt-1 text-sm text-gray-500">
      Bu mağazanın ürün kategorilerini yönetin.
    </p>
  </div>

  <button
    type="button"
    onClick={() => setIsCategoryModalOpen(true)}
    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
  >
    <Plus size={18} />
    Yeni Kategori
  </button>
</div>

    {categories.length === 0 ? (
      <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
        <Store
          size={30}
          className="mx-auto text-gray-400"
        />

        <p className="mt-3 text-sm font-medium text-gray-700">
          Henüz kategori bulunmuyor.
        </p>

        <p className="mt-1 text-xs text-gray-500">
          Bu mağazaya ait kategoriler burada görünecek.
        </p>
      </div>
    ) : (
      <div className="mt-6 w-full overflow-x-auto">
  <table className="w-full min-w-120 text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-sm text-gray-500">
              <th className="px-4 py-3 font-medium">
                Kategori
              </th>

              <th className="px-4 py-3 text-right font-medium">
  İşlemler
</th>
            </tr>
          </thead>

          <tbody>
           {categories.map((category) => (
  <tr
    key={category.id}
    className="border-b border-gray-100 last:border-0"
  >
    <td className="px-4 py-4">
  <div className="flex items-center gap-3">
    <span className="font-medium text-gray-900">
      {category.name}
    </span>

    {category.status === "Active" ? (
      <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
        Aktif
      </span>
    ) : (
      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500">
        Pasif
      </span>
    )}
  </div>
</td>

   <td className="px-4 py-4">
  <div className="flex flex-wrap justify-end gap-2">
      <button
        type="button"
        onClick={() => {
          setEditingCategoryId(category.id);
          setCategoryName(category.name);
          setIsEditCategoryModalOpen(true);
        }}
        className="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
      >
        Düzenle
      </button>
      {category.status === "Active" && (
  <button
    type="button"
    onClick={() => setCategoryToDeactivate(category)}
    className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
  >
    Devre Dışı Bırak
  </button>
)}
{category.status !== "Active" && (
  <button
    type="button"
    onClick={async () => {
      if (!businessId) {
        return;
      }

      try {
        await activateCategory(
          businessId,
          category.id
        );

        const data = await getCategories(businessId);

        setCategories(data);
      } catch (error) {
        console.error(
          "Kategori aktifleştirilemedi:",
          error
        );
      }
    }}
    className="cursor-pointer rounded-lg border border-green-200 px-3 py-2 text-xs font-medium text-green-600 transition hover:bg-green-50"
  >
    Aktifleştir
  </button>
)}
  </div>
    </td>
    
  </tr>
))}
          </tbody>
        </table>
      </div>
    )}
  </div>
)}

{/* Subscriptions */}
{activeTab === "subscriptions" && !planFeatures?.subscriptions.management && (
  <section className="border border-[#E7D9B9] bg-[#FFFCF5] p-8 text-center">
    <p className="text-xs font-bold tracking-widest text-[#9B6A24]">PAZORA PRO</p>
    <h2 className="mt-2 text-xl font-semibold text-[#173C2B]">Müşteri aboneliklerini yönetin</h2>
    <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#718579]">Tekrarlayan müşteri siparişlerini görüntülemek ve yönetmek için aktif PRO aboneliği gerekir.</p>
    <Link to="/seller-plans" className="mt-5 inline-flex bg-[#176B45] px-5 py-3 text-sm font-semibold text-white">PRO planını incele</Link>
  </section>
)}

{activeTab === "subscriptions" && planFeatures?.subscriptions.management && (
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    <div>
      <h2 className="text-lg font-semibold text-gray-900">
        Abonelikler
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Bu mağazanın aboneliklerini görüntüleyin.
      </p>
    </div>

    {subscriptionsLoading && (
      <div className="mt-6 rounded-xl bg-gray-50 px-6 py-10 text-center">
        <p className="text-sm text-gray-500">
          Abonelikler yükleniyor...
        </p>
      </div>
    )}

    {subscriptionsError &&
      !subscriptionsLoading && (
        <div className="mt-6 rounded-xl bg-red-50 px-6 py-4 text-center">
          <p className="text-sm text-red-600">
            {subscriptionsError}
          </p>
        </div>
      )}

    {!subscriptionsLoading &&
      !subscriptionsError &&
      subscriptions.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
          <p className="text-sm font-medium text-gray-700">
            Henüz abonelik bulunmuyor.
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Bu mağazaya ait abonelikler burada görünecek.
          </p>
        </div>
      )}

    {!subscriptionsLoading &&
      !subscriptionsError &&
      subscriptions.length > 0 && (
        <div className="mt-6 w-full overflow-x-auto">
  <table className="w-full min-w-225 text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-sm text-gray-500">
                <th className="px-4 py-3 font-medium">
                  Abonelik
                </th>

                <th className="px-4 py-3 font-medium">
                  Kullanıcı
                </th>

                <th className="px-4 py-3 font-medium">
                  Durum
                </th>
                <th className="px-4 py-3 font-medium">
     Sipariş Durumu
     </th>
                <th className="px-4 py-3 font-medium">
                  Sonraki Teslimat
                </th>

                <th className="px-4 py-3 text-right font-medium">
                  Ürün Sayısı
                </th>
                <th className="px-4 py-3 text-right font-medium">
  İşlem
</th>
              </tr>
            </thead>
            
            <tbody>
              {subscriptions.map((subscription) => (
                <tr
                  key={subscription.id}
                  className="border-b border-gray-100 last:border-0"
                >
                  <td className="px-4 py-4 text-sm font-medium text-gray-900">
                    #{subscription.id.slice(0, 8)}
                  </td>

                  <td className="px-4 py-4">
  <div className="text-sm font-medium text-gray-900">
    {subscription.customerName}
  </div>

  <div className="mt-1 text-xs text-gray-500">
    @{subscription.customerUsername}
  </div>
</td>

                  <td className="px-4 py-4">
                    <span
  className={`rounded-full px-3 py-1 text-xs font-medium ${
    subscription.status === "Active"
      ? "bg-green-50 text-green-700"
      : subscription.status === "Cancelled"
        ? "bg-red-50 text-red-700"
        : "bg-gray-100 text-gray-700"
  }`}
>
  {subscription.status === "Active"
    ? "Aktif"
    : subscription.status === "Cancelled"
      ? "İptal Edildi"
      : subscription.status}
</span>
                  </td>
<td className="px-4 py-4">
  {subscription.lastGeneratedOrderId ? (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        subscriptionOrderStatuses[subscription.id] === "Paid"
          ? "bg-yellow-50 text-yellow-700"
          : subscriptionOrderStatuses[subscription.id] === "Processing"
            ? "bg-blue-50 text-blue-700"
            : subscriptionOrderStatuses[subscription.id] === "Shipped"
              ? "bg-indigo-50 text-indigo-700"
              : subscriptionOrderStatuses[subscription.id] === "Delivered"
                ? "bg-green-50 text-green-700"
                : subscriptionOrderStatuses[subscription.id] === "Cancelled"
                  ? "bg-red-50 text-red-700"
                  : "bg-gray-100 text-gray-700"
      }`}
    >
      {subscriptionOrderStatuses[subscription.id] === "Paid"
        ? "Ödendi"
        : subscriptionOrderStatuses[subscription.id] === "Processing"
          ? "İşleniyor"
          : subscriptionOrderStatuses[subscription.id] === "Shipped"
            ? "Kargoda"
            : subscriptionOrderStatuses[subscription.id] === "Delivered"
              ? "Teslim Edildi"
              : subscriptionOrderStatuses[subscription.id] === "Cancelled"
                ? "İptal Edildi"
                : "Yükleniyor..."}
    </span>
  ) : (
    <span className="text-sm text-gray-400">
      Sipariş yok
    </span>
  )}
</td>
                  <td className="px-4 py-4 text-sm text-gray-600">
  <div>
    {new Date(
      subscription.nextDeliveryDate
    ).toLocaleDateString("tr-TR")}
  </div>

  <div className="mt-1 text-xs text-gray-400">
    Teslimat günü:{" "}
{[
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
][subscription.deliveryDay] ?? "Bilinmiyor"}
  </div>
</td>

                  <td className="px-4 py-4 text-right text-sm text-gray-600">
                    {subscription.items.length}
                  </td>
                  <td className="px-4 py-4 text-right">
  <button
    type="button"
onClick={() => handleOpenSubscription(subscription)}
    className="rounded-lg border cursor-pointer border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
  >
    Detaylar
  </button>
</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
  </div>
)}
{isCategoryModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Yeni Kategori
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Mağazanız için yeni bir kategori oluşturun.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCategoryModalOpen(false)}
          className="cursor-pointer text-gray-400 transition hover:text-gray-600"
        >
          ✕
        </button>
      </div>

      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700">
          Kategori Adı
        </label>

       <input
  type="text"
  value={categoryName}
  onChange={(e) => setCategoryName(e.target.value)}
  placeholder="Örn. Elektronik"
  className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
/>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setIsCategoryModalOpen(false)}
          className="cursor-pointer rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          İptal
        </button>

        <button
          type="button"
          onClick={handleCreateCategory}
          className="cursor-pointer rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
        >
          Oluştur
        </button>
      </div>
    </div>
  </div>
)}
{isEditCategoryModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Kategori Düzenle
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Kategori adını güncelleyin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsEditCategoryModalOpen(false);
            setEditingCategoryId(null);
            setCategoryName("");
          }}
          className="cursor-pointer text-gray-400 transition hover:text-gray-600"
        >
          ✕
        </button>
      </div>

      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700">
          Kategori Adı
        </label>

        <input
          type="text"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
          className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={() => {
            setIsEditCategoryModalOpen(false);
            setEditingCategoryId(null);
            setCategoryName("");
          }}
          className="cursor-pointer rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          İptal
        </button>

        <button
          type="button"
          onClick={handleUpdateCategory}
          className="cursor-pointer rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
        >
          Kaydet
        </button>
      </div>
    </div>
  </div>
)}
{categoryToDeactivate && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl sm:p-6">
      <h3 className="text-lg font-semibold text-gray-900">
        Kategoriyi Devre Dışı Bırak
      </h3>

      <p className="mt-2 text-sm leading-6 text-gray-500">
        <span className="font-medium text-gray-900">
          {categoryToDeactivate.name}
        </span>{" "}
        kategorisini devre dışı bırakmak istediğinizden
        emin misiniz?
      </p>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={() => setCategoryToDeactivate(null)}
          className="cursor-pointer rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          İptal
        </button>

        <button
          type="button"
          onClick={async () => {
            await handleDeactivateCategory(
              categoryToDeactivate.id
            );

            setCategoryToDeactivate(null);
          }}
          className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
        >
          Devre Dışı Bırak
        </button>
      </div>
    </div>
  </div>
)}
      {/* Orders */}
      {activeTab === "orders" && (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Siparişler
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Bu mağazanın siparişlerini yönetin.
            </p>
          </div>

          {ordersLoading && (
            <div className="mt-6 text-sm text-gray-500">
              Siparişler yükleniyor...
            </div>
          )}

          {ordersError && (
            <div className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {ordersError}
            </div>
          )}

          {!ordersLoading &&
            !ordersError &&
            orders.length === 0 && (
              <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                <Store
                  size={30}
                  className="mx-auto text-gray-400"
                />

                <p className="mt-3 text-sm font-medium text-gray-700">
                  Henüz sipariş bulunmuyor.
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Bu mağazaya ait siparişler burada
                  görünecek.
                </p>
              </div>
            )}

          {!ordersLoading &&
            !ordersError &&
            orders.length > 0 && (
              <div className="mt-6 w-full overflow-x-auto">
  <table className="w-full min-w-162.5 text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-sm text-gray-500">
                      <th className="px-4 py-3 font-medium">
                        Sipariş
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Durum
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Tarih
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Ürün
                      </th>

                      <th className="px-4 py-3 text-right font-medium">
                        Toplam
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map(
                      (order) => (
                        <tr
                          key={order.id}
                          className="border-b border-gray-100 last:border-0"
                        >
                          <td className="px-4 py-4 text-sm font-medium text-gray-900">
                            #
                            {order.id.slice(
                              0,
                              8
                            )}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${getOrderStatusStyle(
                                order.status
                              )}`}
                            >
                              {getOrderStatusLabel(
                                order.status
                              )}
                            </span>
                          </td>

                          <td className="px-4 py-4 text-sm text-gray-600">
                            {new Date(
                              order.createdAt
                            ).toLocaleDateString(
                              "tr-TR"
                            )}
                          </td>

                          <td className="px-4 py-4 text-sm text-gray-600">
                            {
                              order.totalItems
                            }
                          </td>

                          <td className="px-4 py-4 text-right">
                            <div className="flex items-center justify-end gap-3">
                              <span className="text-sm font-semibold text-gray-900">
                                ₺
                                {order.totalAmount.toFixed(
                                  2
                                )}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenOrder(
                                    order.id
                                  )
                                }
                                className="rounded-lg cursor-pointer border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                              >
                                Detaylar
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
        </div>
      )}
{/* =========================
    ORDER DETAILS MODAL
========================= */}
{selectedOrder && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
<div className="flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl">
      {/* Header */}
<div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:px-6 sm:py-4">        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Sipariş Detayı
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            #{selectedOrder.id.slice(0, 8)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSelectedOrder(null)}
          className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:space-y-6 sm:p-6">

        {/* Müşteri Bilgileri */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Müşteri Bilgileri
          </h3>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <p className="text-xs text-gray-500">
                  Ad Soyad
                </p>

                <p className="mt-1 text-sm font-medium text-gray-900">
                  {selectedOrder.customerName}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Kullanıcı Adı
                </p>

                <p className="mt-1 text-sm font-medium text-gray-900">
                  @{selectedOrder.customerUsername}
                </p>
              </div>

            </div>
          </div>
        </div>

        {/* Sipariş Durumu */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Sipariş Durumu
          </h3>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">

  <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">

              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                  selectedOrder.status === "Paid"
                    ? "bg-blue-50 text-blue-700"
                    : selectedOrder.status === "Processing"
                      ? "bg-yellow-50 text-yellow-700"
                      : selectedOrder.status === "Shipped"
                        ? "bg-purple-50 text-purple-700"
                        : selectedOrder.status === "Delivered"
                          ? "bg-green-50 text-green-700"
                          : selectedOrder.status === "Cancelled"
                            ? "bg-red-50 text-red-700"
                            : "bg-gray-100 text-gray-700"
                }`}
              >
                {selectedOrder.status === "Paid"
                  ? "Ödendi"
                  : selectedOrder.status === "Processing"
                    ? "Hazırlanıyor"
                    : selectedOrder.status === "Shipped"
                      ? "Kargoda"
                      : selectedOrder.status === "Delivered"
                        ? "Teslim Edildi"
                        : selectedOrder.status === "Cancelled"
                          ? "İptal Edildi"
                          : selectedOrder.status}
              </span>

             <div className="flex w-full flex-wrap gap-2 sm:w-auto">

                {/* Paid -> Processing */}
                {selectedOrder.status === "Paid" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleStartProcessing(selectedOrder.id)
                    }
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    İşleme Al
                  </button>
                )}

                {/* Processing -> Shipped */}
                {selectedOrder.status === "Processing" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleShipOrder(selectedOrder.id)
                    }
                    className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-700"
                  >
                    Kargoya Ver
                  </button>
                )}

                {/* Shipped -> Delivered */}
                {selectedOrder.status === "Shipped" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleDeliverOrder(selectedOrder.id)
                    }
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
                  >
                    Teslim Edildi
                  </button>
                )}

                {/* Paid / Processing -> Cancel */}
                {(selectedOrder.status === "Paid" ||
                  selectedOrder.status === "Processing") && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCancelOrder(selectedOrder.id)
                    }
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                  >
                    İptal Et
                  </button>
                )}

              </div>
            </div>
          </div>
        </div>

        {/* Sipariş Tarihi */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Sipariş Bilgileri
          </h3>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div>
              <p className="text-xs text-gray-500">
                Sipariş Tarihi
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {new Date(
                  selectedOrder.createdAt
                ).toLocaleString("tr-TR")}
              </p>
            </div>
          </div>
        </div>

        {/* Teslimat Adresi */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Teslimat Adresi
          </h3>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">

            <div className="space-y-3">

              <div>
                <p className="text-xs text-gray-500">
                  Ad Soyad
                </p>

                <p className="mt-1 text-sm text-gray-900">
                  {selectedOrder.deliveryAddress.fullName}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Telefon
                </p>

                <p className="mt-1 text-sm text-gray-900">
                  {selectedOrder.deliveryAddress.phoneNumber}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Adres
                </p>

                <p className="mt-1 text-sm text-gray-900">
                  {selectedOrder.deliveryAddress.addressLine}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs text-gray-500">
                    Şehir
                  </p>

                  <p className="mt-1 text-sm text-gray-900">
                    {selectedOrder.deliveryAddress.city}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    İlçe
                  </p>

                  <p className="mt-1 text-sm text-gray-900">
                    {selectedOrder.deliveryAddress.district}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Mahalle
                  </p>

                  <p className="mt-1 text-sm text-gray-900">
                    {selectedOrder.deliveryAddress.neighborhood}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Sokak
                  </p>

                  <p className="mt-1 text-sm text-gray-900">
                    {selectedOrder.deliveryAddress.street}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Bina No
                  </p>

                  <p className="mt-1 text-sm text-gray-900">
                    {selectedOrder.deliveryAddress.buildingNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Daire No
                  </p>

                  <p className="mt-1 text-sm text-gray-900">
                    {selectedOrder.deliveryAddress.apartmentNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Posta Kodu
                  </p>

                  <p className="mt-1 text-sm text-gray-900">
                    {selectedOrder.deliveryAddress.postalCode}
                  </p>
                </div>

              </div>

            </div>
          </div>
        </div>

        {/* Ürünler */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Ürünler
          </h3>

          <div className="overflow-hidden rounded-xl border border-gray-200">

            <div className="divide-y divide-gray-200">

              {selectedOrder.items.map((item) => (
                <div
                  key={item.productId}
                 className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4"
                >
                  <div className="min-w-0">

                    <p className="truncate text-sm font-medium text-gray-900">
                      {item.productName}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Miktar: {item.quantity}
                    </p>

                  </div>

                  <div className="shrink-0 text-right">

                    <p className="text-sm font-medium text-gray-900">
                      {item.totalPrice.toFixed(2)}{" "}
                      {item.currency}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {item.unitPrice.toFixed(2)}{" "}
                      {item.currency} / adet
                    </p>

                  </div>
                </div>
              ))}

            </div>
          </div>
        </div>

        {/* Toplam */}
        <div className="border-t border-gray-200 pt-4">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <span className="text-base font-semibold text-gray-900">
              Toplam
            </span>

            <span className="text-lg font-bold text-gray-900">
              {selectedOrder.totalAmount.toFixed(2)} ₺
            </span>

          </div>

        </div>

      </div>
    </div>
  </div>
)}

{/* Order Details Loading */}
{orderDetailsLoading && (
  <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/20">
    <div className="rounded-xl bg-white px-6 py-4 shadow-lg">
      <p className="text-sm text-gray-600">
        Sipariş detayları yükleniyor...
      </p>
    </div>
  </div>
)}


{/* Order Details Error */}
{orderDetailsError && (
  <div className="fixed bottom-4 left-4 right-4 z-70 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 shadow-lg sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-md">
    {orderDetailsError}
  </div>
)}

{/* =========================
    SUBSCRIPTION DETAILS MODAL
========================= */}
{selectedSubscription && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-2 sm:p-4">
    <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl sm:rounded-2xl">

      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:px-6 sm:py-4">

        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Abonelik Detayı
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            #{selectedSubscription.id.slice(0, 8)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSelectedSubscription(null)}
          className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
        >
          ✕
        </button>

      </div>
{/* Sipariş Durumu */}
{selectedSubscription.lastGeneratedOrderId && (
  <div>
    <h3 className="mb-3 text-sm font-semibold text-gray-900">
      Sipariş Durumu
    </h3>

    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
      {!subscriptionOrder ? (
        <p className="text-sm text-gray-500">
          Sipariş bilgileri yükleniyor...
        </p>
      ) : (
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {getOrderStatusLabel(subscriptionOrder.status)}
          </span>

          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            {subscriptionOrder.status === "Paid" && (
            <button
  type="button"
  disabled={subscriptionOrderActionLoading}
  onClick={async () => {
    try {
      setSubscriptionOrderActionLoading(true);

      await startProcessing(
        selectedSubscription.businessId,
        subscriptionOrder.id
      );

      const updatedOrder = await getBusinessOrder(
        selectedSubscription.businessId,
        subscriptionOrder.id
      );

      setSubscriptionOrder(updatedOrder);
    } catch (error) {
      console.error(
        "Failed to start processing subscription order:",
        error
      );
    } finally {
      setSubscriptionOrderActionLoading(false);
    }
  }}
  className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
>
  {subscriptionOrderActionLoading
    ? "İşleniyor..."
    : "İşleme Al"}
</button>
            )}

            {subscriptionOrder.status === "Processing" && (
     <button
  type="button"
  disabled={subscriptionOrderActionLoading}
  onClick={async () => {
    try {
      setSubscriptionOrderActionLoading(true);

      await shipOrder(
        selectedSubscription.businessId,
        subscriptionOrder.id
      );

      const updatedOrder = await getBusinessOrder(
        selectedSubscription.businessId,
        subscriptionOrder.id
      );

      setSubscriptionOrder(updatedOrder);
    } catch (error) {
      console.error(
        "Failed to ship subscription order:",
        error
      );
    } finally {
      setSubscriptionOrderActionLoading(false);
    }
  }}
  className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
>
  {subscriptionOrderActionLoading
    ? "Gönderiliyor..."
    : "Kargoya Ver"}
</button>
            )}

            {subscriptionOrder.status === "Shipped" && (
  <button
    type="button"
    disabled={subscriptionOrderActionLoading}
    onClick={async () => {
      try {
        setSubscriptionOrderActionLoading(true);

        await deliverOrder(
          selectedSubscription.businessId,
          subscriptionOrder.id
        );

        const updatedOrder = await getBusinessOrder(
          selectedSubscription.businessId,
          subscriptionOrder.id
        );

        setSubscriptionOrder(updatedOrder);
      } catch (error) {
        console.error(
          "Failed to deliver subscription order:",
          error
        );
      } finally {
        setSubscriptionOrderActionLoading(false);
      }
    }}
    className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {subscriptionOrderActionLoading
      ? "Teslim Ediliyor..."
      : "Teslim Edildi"}
  </button>
)}

            {subscriptionOrder.status !== "Delivered" &&
  subscriptionOrder.status !== "Cancelled" && (
    <button
      type="button"
      disabled={subscriptionOrderActionLoading}
      onClick={async () => {
        try {
          setSubscriptionOrderActionLoading(true);

          await cancelOrder(
            selectedSubscription.businessId,
            subscriptionOrder.id
          );

          const updatedOrder = await getBusinessOrder(
            selectedSubscription.businessId,
            subscriptionOrder.id
          );

          setSubscriptionOrder(updatedOrder);
        } catch (error) {
          console.error(
            "Failed to cancel subscription order:",
            error
          );
        } finally {
          setSubscriptionOrderActionLoading(false);
        }
      }}
      className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {subscriptionOrderActionLoading
        ? "İptal Ediliyor..."
        : "İptal Et"}
    </button>
  )}
          </div>
        </div>
      )}
    </div>
  </div>
)}
      {/* Content */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3 sm:space-y-6 sm:p-6">

        {/* Müşteri Bilgileri */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Müşteri Bilgileri
          </h3>
<div className="rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <p className="text-xs text-gray-500">
                  Ad Soyad
                </p>

                <p className="mt-1 text-sm font-medium text-gray-900">
                  {selectedSubscription.customerName}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Kullanıcı Adı
                </p>

                <p className="mt-1 text-sm font-medium text-gray-900">
                  @{selectedSubscription.customerUsername}
                </p>
              </div>

            </div>

          </div>
        </div>

        {/* Durum */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Abonelik Durumu
          </h3>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">

           <div className="w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">

              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                  selectedSubscription.status === "Active"
                    ? "bg-green-50 text-green-700"
                    : selectedSubscription.status === "Cancelled"
                      ? "bg-red-50 text-red-700"
                      : "bg-gray-100 text-gray-700"
                }`}
              >
                {selectedSubscription.status === "Active"
                  ? "Aktif"
                  : selectedSubscription.status === "Cancelled"
                    ? "İptal Edildi"
                    : selectedSubscription.status}
              </span>

              {selectedSubscription.status === "Active" && (
                <button
  type="button"
  disabled={subscriptionActionLoading}
  onClick={async () => {
    try {
      setSubscriptionActionLoading(true);

      await cancelSubscription(
        selectedSubscription.id
      );

      setSelectedSubscription(null);

      await loadSubscriptions();
    } catch (error) {
      console.error(
        "Failed to cancel subscription:",
        error
      );
    } finally {
      setSubscriptionActionLoading(false);
    }
  }}
  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
>
  {subscriptionActionLoading
    ? "İptal Ediliyor..."
    : "İptal Et"}
</button>
              )}

            </div>

          </div>
        </div>

        {/* Ürünler */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Ürünler
          </h3>

          <div className="overflow-hidden rounded-xl border border-gray-200">

            {selectedSubscription.items.length === 0 ? (
              <div className="p-4 text-sm text-gray-500">
                Bu abonelikte ürün bulunmuyor.
              </div>
            ) : (
              <div className="divide-y divide-gray-200">

                {selectedSubscription.items.map((item) => (
                  <div
                    key={item.productId}
                   className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Ürün
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        #{item.productId.slice(0, 8)}
                      </p>
                    </div>

                   <div className="text-left sm:text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {item.quantity} adet
                      </p>
                    </div>
                  </div>
                ))}

              </div>
            )}

          </div>
        </div>

        {/* Adres Bilgileri */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Teslimat Adresi
          </h3>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">

            <div className="space-y-3">

              <div>
                <p className="text-xs text-gray-500">
                  Ad Soyad
                </p>

                <p className="mt-1 text-sm text-gray-900">
                  {selectedSubscription.deliveryAddress.fullName}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Telefon
                </p>

                <p className="mt-1 text-sm text-gray-900">
                  {selectedSubscription.deliveryAddress.phoneNumber}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Adres
                </p>

               <p className="mt-1 wrap-break-word text-sm text-gray-900">
  {selectedSubscription.deliveryAddress.addressLine}
</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs text-gray-500">
                    Şehir
                  </p>

                  <p className="mt-1 wrap-break-word text-sm text-gray-900">
                    {selectedSubscription.deliveryAddress.city}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    İlçe
                  </p>

                  <p className="mt-1 wrap-break-word   text-sm text-gray-900">
                    {selectedSubscription.deliveryAddress.district}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Mahalle
                  </p>

                  <p className="mt-1 wrap-break-word text-sm text-gray-900">
                    {selectedSubscription.deliveryAddress.neighborhood}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Sokak
                  </p>

                 <p className="mt-1 wrap-break-word text-sm text-gray-900">
  {selectedSubscription.deliveryAddress.street}
</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Bina No
                  </p>

                  <p className="mt-1 wrap-break-word text-sm text-gray-900">
                    {selectedSubscription.deliveryAddress.buildingNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Daire No
                  </p>

                  <p className="mt-1 wrap-break-word text-sm text-gray-900">
                    {selectedSubscription.deliveryAddress.apartmentNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Posta Kodu
                  </p>

                  <p className="mt-1 wrap-break-word text-sm text-gray-900">
                    {selectedSubscription.deliveryAddress.postalCode}
                  </p>
                </div>

              </div>

            </div>

          </div>
        </div>

        {/* Teslimat Bilgileri */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Teslimat Bilgileri
          </h3>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">

           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">

              <div>
                <p className="text-xs text-gray-500">
                  Teslimat Günü
                </p>

                <p className="mt-1 text-sm font-medium text-gray-900">
                  {[
                    "Pazar",
                    "Pazartesi",
                    "Salı",
                    "Çarşamba",
                    "Perşembe",
                    "Cuma",
                    "Cumartesi",
                  ][selectedSubscription.deliveryDay] ??
                    "Bilinmiyor"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Sonraki Teslimat
                </p>

                <p className="mt-1 text-sm font-medium text-gray-900">
                  {new Date(
                    selectedSubscription.nextDeliveryDate
                  ).toLocaleDateString("tr-TR")}
                </p>
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  </div>
)}
  </div>
  );
}