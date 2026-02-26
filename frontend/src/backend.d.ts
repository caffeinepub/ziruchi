import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PlaceOrderResult {
    finalAmount: bigint;
    orderId: bigint;
    loyaltyPointsEarned: bigint;
}
export interface Product {
    id: bigint;
    heartNotes: Array<string>;
    name: string;
    longevity: string;
    isFeaturedCollection: boolean;
    usageTags: Array<string>;
    stock: bigint;
    isLimitedEdition: boolean;
    category: ProductCategory;
    baseNotes: Array<string>;
    fragranceType: FragranceType;
    price: bigint;
    topNotes: Array<string>;
}
export interface User {
    id: bigint;
    principal: Principal;
    name?: string;
    createdAt: bigint;
    savedAddresses: Array<string>;
    loyaltyPoints: bigint;
    subscriptionActive: boolean;
    wishlist: Array<bigint>;
}
export interface OrderItem {
    productId: bigint;
    productName: string;
    quantity: bigint;
    price: bigint;
    subtotal: bigint;
}
export interface Coupon {
    expiryTimestamp: bigint;
    code: string;
    discountPercent: bigint;
}
export interface AppOrder {
    id: bigint;
    status: OrderStatus;
    paymentMethod: PaymentMethod;
    userId: Principal;
    discountAmount: bigint;
    createdAt: bigint;
    totalAmount: bigint;
    couponApplied?: string;
    items: Array<OrderItem>;
}
export interface UpdateProductArgs {
    heartNotes: Array<string>;
    name: string;
    longevity: string;
    isFeaturedCollection: boolean;
    usageTags: Array<string>;
    stock: bigint;
    isLimitedEdition: boolean;
    category: ProductCategory;
    baseNotes: Array<string>;
    fragranceType: FragranceType;
    price: bigint;
    topNotes: Array<string>;
}
export interface InventoryItem {
    productId: bigint;
    productName: string;
    currentStock: bigint;
}
export interface Cart {
    lastUpdated: bigint;
    items: Array<CartItem>;
}
export interface CartItem {
    productId: bigint;
    quantity: bigint;
}
export interface UserProfile {
    name?: string;
    savedAddresses: Array<string>;
    loyaltyPoints: bigint;
    subscriptionActive: boolean;
    wishlist: Array<bigint>;
}
export interface Review {
    id: bigint;
    userId: Principal;
    createdAt: bigint;
    productId: bigint;
    comment: string;
    rating: bigint;
}
export enum FragranceType {
    fresh = "fresh",
    herbal = "herbal",
    floral = "floral",
    musk = "musk",
    citrus = "citrus",
    spicy = "spicy",
    fruity = "fruity",
    oriental = "oriental",
    gourmand = "gourmand",
    woody = "woody"
}
export enum OrderStatus {
    shipped = "shipped",
    cancelled = "cancelled",
    pending = "pending",
    delivered = "delivered",
    processing = "processing"
}
export enum PaymentMethod {
    upi = "upi",
    creditCard = "creditCard",
    debitCard = "debitCard",
    netBanking = "netBanking"
}
export enum ProductCategory {
    comboPack = "comboPack",
    bodyMist = "bodyMist",
    eauDeParfum = "eauDeParfum",
    eauDeToilette = "eauDeToilette",
    luxuryAttar = "luxuryAttar"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAddress(address: string): Promise<void>;
    addCoupon(code: string, discountPercent: bigint, expiryTimestamp: bigint): Promise<void>;
    addToCart(productId: bigint, quantity: bigint): Promise<void>;
    addToWishlist(productId: bigint): Promise<void>;
    applyCoupon(totalAmount: bigint, couponCode: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProduct(name: string, category: ProductCategory, fragranceType: FragranceType, longevity: string, usageTags: Array<string>, topNotes: Array<string>, heartNotes: Array<string>, baseNotes: Array<string>, price: bigint, stock: bigint, isLimitedEdition: boolean, isFeaturedCollection: boolean): Promise<bigint>;
    deleteProduct(productId: bigint): Promise<void>;
    getAllCoupons(): Promise<Array<Coupon>>;
    getAllOrders(): Promise<Array<AppOrder>>;
    getAllProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Cart | null>;
    getFeaturedProducts(): Promise<Array<Product>>;
    getInventorySummary(): Promise<Array<InventoryItem>>;
    getMyOrders(): Promise<Array<AppOrder>>;
    getMyProfile(): Promise<User>;
    getOrder(orderId: bigint): Promise<AppOrder | null>;
    getOrdersByStatus(status: OrderStatus): Promise<Array<AppOrder>>;
    getProduct(productId: bigint): Promise<Product>;
    getProductAverageRating(productId: bigint): Promise<{
        reviews: Array<Review>;
        averageRating: bigint;
    }>;
    getProductReviews(productId: bigint): Promise<Array<Review>>;
    getProductsByCategory(category: ProductCategory): Promise<Array<Product>>;
    getUserOrders(userId: Principal): Promise<Array<AppOrder>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    hasUserReviewedProduct(productId: bigint): Promise<boolean>;
    initialize(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    loginOrRegisterUser(name: string): Promise<User>;
    placeOrder(items: Array<OrderItem>, totalAmount: bigint, couponApplied: string | null, discountAmount: bigint, paymentMethod: PaymentMethod): Promise<PlaceOrderResult>;
    removeAddress(address: string): Promise<void>;
    removeFromCart(productId: bigint): Promise<void>;
    removeFromWishlist(productId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitReview(productId: bigint, rating: bigint, comment: string): Promise<void>;
    toggleSubscription(): Promise<boolean>;
    updateOrderStatus(orderId: bigint, newStatus: OrderStatus): Promise<void>;
    updateProduct(productId: bigint, update: UpdateProductArgs): Promise<void>;
    updateUserName(newName: string): Promise<void>;
}
